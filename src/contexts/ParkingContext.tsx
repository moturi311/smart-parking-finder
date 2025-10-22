import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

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
  const [filters, setFilters] = useState({
    maxPrice: 200, // KSH 200 max filter
    maxDistance: 5,
    amenities: [],
  });

  const refreshData = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setParkingSpots(generateMockParkingSpots());
      setIsLoading(false);
    }, 1000);
  };

  useEffect(() => {
    refreshData();
    
    // Set up real-time updates
    const interval = setInterval(() => {
      setParkingSpots(prev => prev.map(spot => ({
        ...spot,
        availability: {
          ...spot.availability,
          available: Math.max(0, spot.availability.available + (Math.random() > 0.5 ? 1 : -1)),
        },
      })));
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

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
        refreshData,
        isLoading,
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
};
