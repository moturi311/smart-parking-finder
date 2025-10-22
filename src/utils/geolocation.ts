// Geolocation utilities for parking spot calculations

export interface Coordinates {
  lat: number;
  lng: number;
}

/**
 * Validate if coordinates are within valid ranges
 * @param coords Coordinates to validate
 * @returns boolean indicating if coordinates are valid
 */
export const isValidCoordinates = (coords: Coordinates): boolean => {
  return (
    typeof coords.lat === 'number' &&
    typeof coords.lng === 'number' &&
    coords.lat >= -90 &&
    coords.lat <= 90 &&
    coords.lng >= -180 &&
    coords.lng <= 180 &&
    !isNaN(coords.lat) &&
    !isNaN(coords.lng)
  );
};

/**
 * Sanitize coordinates to ensure they are within valid ranges
 * @param coords Coordinates to sanitize
 * @returns Valid coordinates or Nairobi center as fallback
 */
export const sanitizeCoordinates = (coords: Coordinates): Coordinates => {
  if (isValidCoordinates(coords)) {
    return coords;
  }
  
  console.warn('Invalid coordinates detected:', coords, 'Using Nairobi center as fallback');
  return getNairobiCenterCoords();
};

/**
 * Test coordinate validation with sample data
 */
export const testCoordinateValidation = () => {
  const testCases = [
    { lat: -1.2921, lng: 36.8219, expected: true }, // Valid Nairobi coords
    { lat: 91, lng: 36.8219, expected: false }, // Invalid lat > 90
    { lat: -91, lng: 36.8219, expected: false }, // Invalid lat < -90
    { lat: -1.2921, lng: 181, expected: false }, // Invalid lng > 180
    { lat: -1.2921, lng: -181, expected: false }, // Invalid lng < -180
    { lat: NaN, lng: 36.8219, expected: false }, // NaN lat
    { lat: -1.2921, lng: NaN, expected: false }, // NaN lng
  ];
  
  console.log('Testing coordinate validation:');
  testCases.forEach((test, index) => {
    const result = isValidCoordinates(test);
    const status = result === test.expected ? '✅ PASS' : '❌ FAIL';
    console.log(`Test ${index + 1}: ${status} - lat: ${test.lat}, lng: ${test.lng} -> ${result}`);
  });
};

export interface GeolocationResult {
  coords: Coordinates;
  accuracy: number;
  timestamp: number;
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param coord1 First coordinate
 * @param coord2 Second coordinate
 * @returns Distance in kilometers
 */
export const calculateDistance = (coord1: Coordinates, coord2: Coordinates): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(coord2.lat - coord1.lat);
  const dLng = toRadians(coord2.lng - coord1.lng);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(coord1.lat)) * Math.cos(toRadians(coord2.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 100) / 100; // Round to 2 decimal places
};

/**
 * Convert degrees to radians
 */
const toRadians = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

/**
 * Get user's current location using browser geolocation API
 * @param options Geolocation options
 * @returns Promise with user coordinates
 */
export const getCurrentLocation = (options?: PositionOptions): Promise<GeolocationResult> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    const defaultOptions: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000, // 5 minutes
      ...options
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          coords: {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          },
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        });
      },
      (error) => {
        let errorMessage = 'Failed to get location';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied by user';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out';
            break;
        }
        
        reject(new Error(errorMessage));
      },
      defaultOptions
    );
  });
};

/**
 * Sort parking spots by distance from user location
 * @param spots Array of parking spots
 * @param userLocation User's current location
 * @returns Sorted array of spots with distance property updated
 */
export const sortByDistance = <T extends { location: Coordinates; distance?: number }>(
  spots: T[],
  userLocation: Coordinates
): T[] => {
  return spots
    .map(spot => ({
      ...spot,
      distance: calculateDistance(userLocation, spot.location)
    }))
    .sort((a, b) => a.distance - b.distance);
};

/**
 * Filter parking spots within a certain radius
 * @param spots Array of parking spots
 * @param userLocation User's current location
 * @param radiusKm Radius in kilometers
 * @returns Filtered array of spots within radius
 */
export const filterByRadius = <T extends { location: Coordinates }>(
  spots: T[],
  userLocation: Coordinates,
  radiusKm: number
): T[] => {
  return spots.filter(spot => 
    calculateDistance(userLocation, spot.location) <= radiusKm
  );
};

/**
 * Get Nairobi city center coordinates (fallback location)
 */
export const getNairobiCenterCoords = (): Coordinates => ({
  lat: -1.2921,
  lng: 36.8219
});

/**
 * Check if coordinates are within Nairobi bounds (approximate)
 */
export const isWithinNairobi = (coords: Coordinates): boolean => {
  const nairobiBounds = {
    north: -1.163,
    south: -1.444,
    east: 37.103,
    west: 36.650
  };
  
  return (
    coords.lat >= nairobiBounds.south &&
    coords.lat <= nairobiBounds.north &&
    coords.lng >= nairobiBounds.west &&
    coords.lng <= nairobiBounds.east
  );
};
