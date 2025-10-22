import { useState, useEffect, useMemo } from 'react';
import { ParkingSpot } from '../contexts/ParkingContext';
import { 
  getCurrentLocation, 
  sortByDistance, 
  filterByRadius, 
  getNairobiCenterCoords,
  Coordinates 
} from '../utils/geolocation';

export type FilterType = 'all' | 'nearby' | 'cheapest' | 'available';
export type SortType = 'distance' | 'price' | 'rating' | 'availability';

interface UseLocationAndFiltersReturn {
  userLocation: Coordinates | null;
  locationError: string | null;
  isLoadingLocation: boolean;
  activeFilter: FilterType;
  setActiveFilter: (filter: FilterType) => void;
  filteredSpots: ParkingSpot[];
  searchResults: ParkingSpot[];
  requestLocation: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const useLocationAndFilters = (
  parkingSpots: ParkingSpot[],
  searchLocation: string
): UseLocationAndFiltersReturn => {
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Request user location
  const requestLocation = async () => {
    setIsLoadingLocation(true);
    setLocationError(null);
    
    try {
      const location = await getCurrentLocation();
      setUserLocation(location.coords);
    } catch (error) {
      setLocationError(error instanceof Error ? error.message : 'Failed to get location');
      // Fallback to Nairobi center
      setUserLocation(getNairobiCenterCoords());
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // Auto-request location on mount
  useEffect(() => {
    requestLocation();
  }, []);

  // Update parking spots with distances when user location changes
  const spotsWithDistance = useMemo(() => {
    if (!userLocation || !parkingSpots.length) return parkingSpots;
    
    return sortByDistance(parkingSpots, userLocation);
  }, [parkingSpots, userLocation]);

  // Filter spots based on active filter
  const filteredSpots = useMemo(() => {
    let filtered = [...spotsWithDistance];

    switch (activeFilter) {
      case 'nearby':
        // Show spots within 5km, sorted by distance
        if (userLocation) {
          filtered = filterByRadius(filtered, userLocation, 5);
        }
        break;
        
      case 'cheapest':
        // Sort by hourly price (ascending)
        filtered = filtered.sort((a, b) => a.pricing.hourly - b.pricing.hourly);
        break;
        
      case 'available':
        // Filter only spots with available spaces, sorted by availability
        filtered = filtered
          .filter(spot => spot.availability.available > 0)
          .sort((a, b) => b.availability.available - a.availability.available);
        break;
        
      default:
        // 'all' - keep current order (by distance if location available)
        break;
    }

    return filtered;
  }, [spotsWithDistance, activeFilter, userLocation]);

  // Search functionality
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return filteredSpots;

    const query = searchQuery.toLowerCase();
    return filteredSpots.filter(spot => 
      spot.name.toLowerCase().includes(query) ||
      spot.location.address.toLowerCase().includes(query) ||
      spot.amenities.some(amenity => amenity.toLowerCase().includes(query))
    );
  }, [filteredSpots, searchQuery]);

  return {
    userLocation,
    locationError,
    isLoadingLocation,
    activeFilter,
    setActiveFilter,
    filteredSpots,
    searchResults,
    requestLocation,
    searchQuery,
    setSearchQuery
  };
};
