import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { useParking } from '../contexts/ParkingContext';
import { isValidCoordinates, sanitizeCoordinates, testCoordinateValidation } from '../utils/geolocation';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import '../styles/mapbox-custom.css';
import { 
  ArrowLeft, 
  Layers, 
  Navigation, 
  Filter,
  MapPin,
  Car,
  DollarSign,
  Clock
} from 'lucide-react';

// Set Mapbox access token
// TODO: Replace with your own Mapbox token from https://account.mapbox.com/access-tokens/
// For production, store this in environment variables
mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN || 'pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4NXVycTA2emYycXBndHRqcmZ3N3gifQ.rJcFIG214AriISLbB6B5aw';

const MapPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { parkingSpots, selectedSpot, setSelectedSpot } = useParking();
  const [mapStyle, setMapStyle] = useState('satellite');
  const [showFilters, setShowFilters] = useState(false);
  const [userLocation] = useState({ lat: -1.2921, lng: 36.8219 }); // Nairobi city center
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);

  // Get selected spot from navigation state
  const initialSelectedSpot = location.state?.selectedSpot;

  useEffect(() => {
    if (initialSelectedSpot) {
      setSelectedSpot(initialSelectedSpot);
    }
  }, [initialSelectedSpot, setSelectedSpot]);

  // Run coordinate validation test on component mount
  useEffect(() => {
    testCoordinateValidation();
  }, []);

  // Initialize Mapbox map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    try {
      // Validate user location coordinates
      const validUserLocation = isValidCoordinates(userLocation) 
        ? userLocation 
        : { lat: -1.2921, lng: 36.8219 }; // Nairobi center fallback

      const map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: mapStyle === 'satellite' ? 'mapbox://styles/mapbox/satellite-v9' : 'mapbox://styles/mapbox/streets-v11',
        center: [validUserLocation.lng, validUserLocation.lat],
        zoom: 12,
        pitch: 45,
        bearing: 0
      });

      mapRef.current = map;

      // Add navigation controls
      map.addControl(new mapboxgl.NavigationControl(), 'top-right');

      // Add user location marker
      new mapboxgl.Marker({
        color: '#3b82f6',
        scale: 0.8
      })
        .setLngLat([validUserLocation.lng, validUserLocation.lat])
        .addTo(map);

      return () => {
        map.remove();
      };
    } catch (error) {
      console.error('Error initializing map:', error);
    }
  }, [userLocation.lat, userLocation.lng, mapStyle]);

  // Add parking spot markers
  useEffect(() => {
    if (!mapRef.current || !parkingSpots.length) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Add new markers for each parking spot with valid coordinates
    parkingSpots.forEach(spot => {
      // Validate and sanitize coordinates
      if (!isValidCoordinates(spot.location)) {
        console.warn(`Invalid coordinates for parking spot ${spot.name}:`, spot.location);
        return; // Skip this spot
      }

      const sanitizedCoords = sanitizeCoordinates(spot.location);
      
      // Create custom marker element
      const markerEl = document.createElement('div');
      markerEl.className = 'parking-marker';
      markerEl.innerHTML = `
        <div class="relative">
          <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg border-2 border-white">
            ${spot.availability.available}
          </div>
          <div class="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded-full whitespace-nowrap">
            KSH ${spot.pricing.hourly}/hr
          </div>
        </div>
      `;

      try {
        const marker = new mapboxgl.Marker(markerEl)
          .setLngLat([sanitizedCoords.lng, sanitizedCoords.lat])
          .addTo(mapRef.current!);

        // Add click event to marker
        markerEl.addEventListener('click', () => {
          setSelectedSpot(spot);
          mapRef.current?.flyTo({
            center: [sanitizedCoords.lng, sanitizedCoords.lat],
            zoom: 15,
            duration: 1000
          });
        });

        markersRef.current.push(marker);
      } catch (error) {
        console.error(`Failed to create marker for ${spot.name}:`, error);
      }
    });

    return () => {
      markersRef.current.forEach(marker => marker.remove());
      markersRef.current = [];
    };
  }, [parkingSpots, setSelectedSpot]);

  // Handle map style change
  const handleMapStyleChange = (style: string) => {
    setMapStyle(style);
    if (mapRef.current) {
      const styleUrl = style === 'satellite' 
        ? 'mapbox://styles/mapbox/satellite-v9' 
        : 'mapbox://styles/mapbox/streets-v11';
      mapRef.current.setStyle(styleUrl);
    }
  };

  // Real Mapbox map container
  const MapContainer: React.FC = () => {
    return (
      <div 
        ref={mapContainerRef}
        className="relative w-full h-full rounded-2xl overflow-hidden"
        style={{ minHeight: '400px' }}
      />
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative">
      {/* Header */}
      <motion.header
        className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <motion.button
          className="glass-card p-3 rounded-full"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="w-6 h-6 text-white" />
        </motion.button>

        <div className="flex space-x-3">
          <motion.button
            className="glass-card p-3 rounded-full"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="w-6 h-6 text-white" />
          </motion.button>

          <motion.button
            className="glass-card p-3 rounded-full"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleMapStyleChange(mapStyle === 'satellite' ? 'street' : 'satellite')}
          >
            <Layers className="w-6 h-6 text-white" />
          </motion.button>
        </div>
      </motion.header>

      {/* Map Container */}
      <div className="absolute inset-0 p-4 pt-20">
        <motion.div
          className="w-full h-full"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <MapContainer />
        </motion.div>
      </div>

      {/* Bottom Sheet */}
      <AnimatePresence>
        {selectedSpot && (
          <motion.div
            className="absolute bottom-0 left-0 right-0 z-30"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="glass-card mx-4 mb-4 rounded-t-3xl p-6">
              {/* Handle */}
              <div className="w-12 h-1 bg-gray-400 rounded-full mx-auto mb-4" />

              {/* Spot Details */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-1">
                    {selectedSpot.name}
                  </h3>
                  <div className="flex items-center text-gray-400 text-sm mb-2">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span>{selectedSpot.location.address}</span>
                  </div>
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center text-green-400">
                      <Car className="w-4 h-4 mr-1" />
                      <span>{selectedSpot.availability.available} available</span>
                    </div>
                    <div className="flex items-center text-blue-400">
                      <Navigation className="w-4 h-4 mr-1" />
                      <span>{selectedSpot.distance} km away</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-bold text-white">
                    KSH {selectedSpot.pricing.hourly}
                  </div>
                  <div className="text-sm text-gray-400">per hour</div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { 
                    icon: Clock, 
                    label: 'ETA', 
                    value: '5 min',
                    color: 'text-blue-400'
                  },
                  { 
                    icon: DollarSign, 
                    label: 'Daily', 
                    value: `KSH ${selectedSpot.pricing.daily}`,
                    color: 'text-green-400'
                  },
                  { 
                    icon: Car, 
                    label: 'Type', 
                    value: 'Covered',
                    color: 'text-purple-400'
                  },
                ].map(({ icon: Icon, label, value, color }) => (
                  <div key={label} className="glass-card rounded-xl p-3 text-center">
                    <Icon className={`w-5 h-5 ${color} mx-auto mb-1`} />
                    <div className="text-sm font-semibold text-white">{value}</div>
                    <div className="text-xs text-gray-400">{label}</div>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <motion.button
                  className="flex-1 glass-button py-3 rounded-xl text-white font-semibold"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(`/booking/${selectedSpot.id}`)}
                >
                  Reserve Spot
                </motion.button>
                <motion.button
                  className="glass-button px-6 py-3 rounded-xl"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Navigation className="w-5 h-5 text-blue-400" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            className="absolute top-20 right-4 z-20 glass-card rounded-2xl p-4 w-64"
            initial={{ opacity: 0, x: 20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.9 }}
          >
            <h3 className="text-lg font-semibold text-white mb-4">Filters</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Max Price</label>
                <input
                  type="range"
                  min="50"
                  max="200"
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Distance</label>
                <input
                  type="range"
                  min="0.1"
                  max="5"
                  step="0.1"
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-sm text-gray-300 mb-2 block">Features</label>
                <div className="space-y-2">
                  {['Covered', 'EV Charging', 'Security', '24/7 Access'].map((feature) => (
                    <label key={feature} className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      <span className="text-sm text-gray-300">{feature}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legend */}
      <motion.div
        className="absolute bottom-4 left-4 glass-card rounded-xl p-3 z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="flex items-center space-x-4 text-xs">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-1" />
            <span className="text-gray-300">Available</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-yellow-500 rounded-full mr-1" />
            <span className="text-gray-300">Limited</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-500 rounded-full mr-1" />
            <span className="text-gray-300">Full</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default MapPage;
