import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { parkingAPI, socketEvents, initializeSocket } from '../services/api';
import { isValidCoordinates, sanitizeCoordinates, getNairobiCenterCoords } from '../utils/geolocation';

export interface ParkingSpot {
  id: string;
  name: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  pricing: {
    hourly: number;
    daily: number;
    monthly: number;
  };
  availability: {
    total: number;
    available: number;
    reserved: number;
  };
  amenities: string[];
  rating: number;
  reviews: number;
  distance: number;
  priceTrend: number[];
  predictedAvailability: { time: string; available: number }[];
  images: string[];
  features: {
    covered: boolean;
    security: boolean;
    evCharging: boolean;
    handicapAccessible: boolean;
  };
}

interface ParkingContextType {
  parkingSpots: ParkingSpot[];
  selectedSpot: ParkingSpot | null;
  setSelectedSpot: (spot: ParkingSpot | null) => void;
  searchLocation: string;
  setSearchLocation: (location: string) => void;
  filters: {
    maxPrice: number;
    maxDistance: number;
    amenities: string[];
  };
  setFilters: (filters: any) => void;
  refreshData: () => void;
  isLoading: boolean;
  error: string | null;
  addParkingSpot: (spot: ParkingSpot) => void;
  updateParkingSpot: (id: string, spot: ParkingSpot) => void;
  deleteParkingSpot: (id: string) => void;
}

const ParkingContext = createContext<ParkingContextType | undefined>(undefined);

export const useParking = () => {
  const context = useContext(ParkingContext);
  if (!context) {
    throw new Error('useParking must be used within a ParkingProvider');
  }
  return context;
};

interface ParkingProviderProps {
  children: ReactNode;
}

// Validate and sanitize parking spot data
const validateParkingSpot = (spot: any): ParkingSpot | null => {
  try {
    // Validate required fields
    if (!spot.name || !spot.location || !spot.pricing || !spot.availability) {
      console.warn('Missing required fields in parking spot:', spot);
      return null;
    }

    // Validate and sanitize coordinates
    const location = {
      lat: parseFloat(spot.location.lat),
      lng: parseFloat(spot.location.lng),
      address: spot.location.address || 'Unknown address'
    };

    if (!isValidCoordinates(location)) {
      console.warn(`Invalid coordinates for parking spot ${spot.name}:`, location);
      // Use Nairobi center as fallback
      const fallbackCoords = getNairobiCenterCoords();
      location.lat = fallbackCoords.lat;
      location.lng = fallbackCoords.lng;
    }

    const sanitizedCoords = sanitizeCoordinates({ lat: location.lat, lng: location.lng });
    
    return {
      id: spot.id || spot._id || `parking-${Date.now()}`,
      name: spot.name,
      location: {
        lat: sanitizedCoords.lat,
        lng: sanitizedCoords.lng,
        address: location.address
      },
      pricing: {
        hourly: Math.max(0, parseInt(spot.pricing.hourly) || 0),
        daily: Math.max(0, parseInt(spot.pricing.daily) || 0),
        monthly: Math.max(0, parseInt(spot.pricing.monthly) || 0),
      },
      availability: {
        total: Math.max(0, parseInt(spot.availability.total) || 0),
        available: Math.max(0, parseInt(spot.availability.available) || 0),
        reserved: Math.max(0, parseInt(spot.availability.reserved) || 0),
      },
      amenities: Array.isArray(spot.amenities) ? spot.amenities : [],
      rating: Math.min(5, Math.max(0, parseFloat(spot.rating) || 0)),
      reviews: Math.max(0, parseInt(spot.reviews) || 0),
      distance: Math.max(0, parseFloat(spot.distance) || 0),
      priceTrend: Array.isArray(spot.priceTrend) ? spot.priceTrend : Array.from({ length: 24 }, () => Math.floor(Math.random() * 80) + 40),
      predictedAvailability: Array.isArray(spot.predictedAvailability) ? spot.predictedAvailability : Array.from({ length: 12 }, (_, i) => ({
        time: `${i + 8}:00`,
        available: Math.floor(Math.random() * 30) + 5,
      })),
      images: Array.isArray(spot.images) ? spot.images : [
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
      ],
      features: {
        covered: Boolean(spot.features?.covered),
        security: Boolean(spot.features?.security),
        evCharging: Boolean(spot.features?.evCharging),
        handicapAccessible: Boolean(spot.features?.handicapAccessible),
      },
    };
  } catch (error) {
    console.error('Error validating parking spot:', error, spot);
    return null;
  }
};

// Mock data generator for dynamic content
const generateMockParkingSpots = (): ParkingSpot[] => {
  const locations = [
    { name: 'Westlands Square Parking', lat: -1.2676, lng: 36.8108, address: 'Westlands Road, Nairobi, Kenya' },
    { name: 'KICC Underground Garage', lat: -1.2921, lng: 36.8219, address: 'Harambee Avenue, Nairobi, Kenya' },
    { name: 'Sarit Centre Parking', lat: -1.2630, lng: 36.7890, address: 'Karuna Road, Westlands, Nairobi' },
    { name: 'Village Market Lot', lat: -1.2320, lng: 36.8050, address: 'Limuru Road, Gigiri, Nairobi' },
    { name: 'CBD Plaza Garage', lat: -1.2864, lng: 36.8172, address: 'Moi Avenue, Nairobi CBD, Kenya' },
  ];

  return locations.map((loc, index) => ({
    id: `parking-${index + 1}`,
    name: loc.name,
    location: {
      lat: loc.lat,
      lng: loc.lng,
      address: loc.address,
    },
    pricing: {
      hourly: Math.floor(Math.random() * 100) + 50, // KSH 50-150 per hour
      daily: Math.floor(Math.random() * 500) + 300, // KSH 300-800 per day
      monthly: Math.floor(Math.random() * 3000) + 2000, // KSH 2000-5000 per month
    },
    availability: {
      total: Math.floor(Math.random() * 100) + 50,
      available: Math.floor(Math.random() * 30) + 5,
      reserved: Math.floor(Math.random() * 10),
    },
    amenities: [
      'Security Guards',
      'Covered Parking',
      'CCTV Surveillance', 
      '24/7 Access',
      'Car Wash Service',
      'Mobile Money Payment',
      'Wheelchair Access',
    ].slice(0, Math.floor(Math.random() * 4) + 2),
    rating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    reviews: Math.floor(Math.random() * 500) + 50,
    distance: Math.round((Math.random() * 2 + 0.1) * 10) / 10,
    priceTrend: Array.from({ length: 24 }, () => Math.floor(Math.random() * 80) + 40), // KSH 40-120
    predictedAvailability: Array.from({ length: 12 }, (_, i) => ({
      time: `${i + 8}:00`,
      available: Math.floor(Math.random() * 30) + 5,
    })),
    images: [
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
    ],
    features: {
      covered: Math.random() > 0.5,
      security: Math.random() > 0.3,
      evCharging: Math.random() > 0.7,
      handicapAccessible: Math.random() > 0.4,
    },
  }));
};

export const ParkingProvider: React.FC<ParkingProviderProps> = ({ children }) => {
  const [parkingSpots, setParkingSpots] = useState<ParkingSpot[]>([]);
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [searchLocation, setSearchLocation] = useState('Nairobi, Kenya');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    maxPrice: 200, // KSH 200 max filter
    maxDistance: 5,
    amenities: [],
  });

  const refreshData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await parkingAPI.getAll({ active: true }) as any;
      if (response && response.success) {
        // Transform and validate API data
        const validatedSpots = response.data
          .map((spot: any) => validateParkingSpot(spot))
          .filter((spot: ParkingSpot | null) => spot !== null) as ParkingSpot[];
        
        setParkingSpots(validatedSpots);
      }
    } catch (error) {
      console.error('Error fetching parking data:', error);
      setError('Failed to load parking data. Using offline mode.');
      // Fallback to mock data if API fails
      setParkingSpots(generateMockParkingSpots());
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize data and set up real-time updates
  useEffect(() => {
    // Initialize socket connection
    const socket = initializeSocket();
    
    // Join home room for real-time updates
    socketEvents.joinHome();
    
    // Load initial data
    refreshData();
    
    // Set up real-time event listeners
    socketEvents.onParkingUpdated((data: any) => {
      console.log('Parking data updated:', data);
      if (data.type === 'created') {
        const validatedSpot = validateParkingSpot(data.data);
        if (validatedSpot) {
          setParkingSpots(prev => [...prev, validatedSpot]);
        }
      } else if (data.type === 'updated') {
        const validatedSpot = validateParkingSpot(data.data);
        if (validatedSpot) {
          setParkingSpots(prev => prev.map(spot => 
            spot.id === data.data._id ? validatedSpot : spot
          ));
        }
      } else if (data.type === 'deleted') {
        setParkingSpots(prev => prev.filter(spot => spot.id !== data.id));
      }
    });

    socketEvents.onAvailabilityChanged((data: any) => {
      console.log('Availability changed:', data);
      setParkingSpots(prev => prev.map(spot => 
        spot.id === data.id 
          ? { ...spot, availability: data.availability }
          : spot
      ));
    });

    socketEvents.onPricingChanged((data: any) => {
      console.log('Pricing changed:', data);
      setParkingSpots(prev => prev.map(spot => 
        spot.id === data.id 
          ? { ...spot, pricing: data.pricing }
          : spot
      ));
    });

    // Cleanup on unmount
    return () => {
      socketEvents.removeAllListeners();
    };
  }, []);

  const addParkingSpot = (spot: ParkingSpot) => {
    setParkingSpots(prev => [...prev, spot]);
  };

  const updateParkingSpot = (id: string, updatedSpot: ParkingSpot) => {
    setParkingSpots(prev => prev.map(spot => 
      spot.id === id ? updatedSpot : spot
    ));
  };

  const deleteParkingSpot = (id: string) => {
    setParkingSpots(prev => prev.filter(spot => spot.id !== id));
  };

  return (
    <ParkingContext.Provider
      value={{
        parkingSpots,
        selectedSpot,
        setSelectedSpot,
        searchLocation,
        setSearchLocation,
        filters,
        setFilters,
        isLoading,
        error,
        refreshData,
        addParkingSpot,
        updateParkingSpot,
        deleteParkingSpot,
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
};
