import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  MapPin, 
  Star, 
  Navigation,
  Heart,
  Zap,
  Shield,
  Car,
  TrendingUp
} from 'lucide-react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { ParkingSpot } from '../contexts/ParkingContext';

interface PremiumParkingCardProps {
  spot: ParkingSpot;
}

const PremiumParkingCard: React.FC<PremiumParkingCardProps> = ({ spot }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const navigate = useNavigate();

  const availabilityPercentage = (spot.availability.available / spot.availability.total) * 100;
  
  const getAvailabilityColor = () => {
    if (availabilityPercentage > 70) return '#10b981'; // Green
    if (availabilityPercentage > 30) return '#f59e0b'; // Yellow
    return '#ef4444'; // Red
  };

  const handleCardClick = () => {
    navigate(`/booking/${spot.id}`);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorited(!isFavorited);
    // Add haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
  };

  const handleNavigateClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate('/map', { state: { selectedSpot: spot } });
  };

  return (
    <motion.div
      className="glass-card rounded-2xl p-6 cursor-pointer relative overflow-hidden"
      whileHover={{ 
        scale: 1.02,
        y: -5,
        transition: { type: "spring", stiffness: 300 }
      }}
      whileTap={{ scale: 0.98 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={handleCardClick}
      layout
    >
      {/* Background Gradient Animation */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10 rounded-2xl"
        animate={{
          opacity: isHovered ? 1 : 0,
        }}
        transition={{ duration: 0.3 }}
      />

      {/* Header */}
      <div className="flex items-start justify-between mb-4 relative z-10">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white mb-1">{spot.name}</h3>
          <div className="flex items-center text-gray-400 text-sm">
            <MapPin className="w-4 h-4 mr-1" />
            <span className="truncate">{spot.location.address}</span>
          </div>
        </div>

        {/* Availability Ring */}
        <div className="relative w-16 h-16 ml-4">
          <CircularProgressbar
            value={availabilityPercentage}
            strokeWidth={8}
            styles={buildStyles({
              strokeLinecap: 'round',
              pathTransitionDuration: 0.5,
              pathColor: getAvailabilityColor(),
              trailColor: 'rgba(255, 255, 255, 0.1)',
            })}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xs font-bold text-white">{spot.availability.available}</span>
            <span className="text-xs text-gray-400">spots</span>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center space-x-4">
          {/* Distance */}
          <div className="flex items-center text-sm text-gray-300">
            <Navigation className="w-4 h-4 mr-1 text-blue-400" />
            <span>{spot.distance} mi</span>
          </div>

          {/* Rating */}
          <div className="flex items-center text-sm text-gray-300">
            <Star className="w-4 h-4 mr-1 text-yellow-400 fill-current" />
            <span>{spot.rating}</span>
            <span className="text-gray-500 ml-1">({spot.reviews})</span>
          </div>

          {/* Price Trend */}
          <div className="flex items-center text-sm text-green-400">
            <TrendingUp className="w-4 h-4 mr-1" />
            <span>Low</span>
          </div>
        </div>

        {/* Price */}
        <div className="text-right">
          <div className="text-xl font-bold text-white">KSH {spot.pricing.hourly}</div>
          <div className="text-xs text-gray-400">per hour</div>
        </div>
      </div>

      {/* Amenities */}
      <div className="flex flex-wrap gap-2 mb-4 relative z-10">
        {spot.amenities.slice(0, 3).map((amenity) => (
          <span
            key={amenity}
            className="px-2 py-1 bg-white/10 rounded-full text-xs text-gray-300 border border-white/20"
          >
            {amenity}
          </span>
        ))}
        {spot.amenities.length > 3 && (
          <span className="px-2 py-1 bg-white/10 rounded-full text-xs text-gray-400 border border-white/20">
            +{spot.amenities.length - 3} more
          </span>
        )}
      </div>

      {/* Feature Icons */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex space-x-3">
          {spot.features.security && (
            <div className="glass-card rounded-full p-2">
              <Shield className="w-4 h-4 text-green-400" />
            </div>
          )}
          {spot.features.evCharging && (
            <div className="glass-card rounded-full p-2">
              <Zap className="w-4 h-4 text-yellow-400" />
            </div>
          )}
          {spot.features.covered && (
            <div className="glass-card rounded-full p-2">
              <Car className="w-4 h-4 text-blue-400" />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <motion.button
            className={`glass-button p-2 rounded-full ${
              isFavorited ? 'text-red-400' : 'text-gray-400'
            }`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleFavoriteClick}
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
          </motion.button>

          <motion.button
            className="glass-button p-2 rounded-full text-blue-400"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleNavigateClick}
          >
            <Navigation className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Hover Overlay with Quick Actions */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-2xl flex items-end justify-center p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <motion.button
          className="glass-button px-6 py-2 rounded-full text-white font-semibold"
          initial={{ y: 20, opacity: 0 }}
          animate={{ 
            y: isHovered ? 0 : 20, 
            opacity: isHovered ? 1 : 0 
          }}
          transition={{ delay: 0.1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Reserve Now
        </motion.button>
      </motion.div>

      {/* Shimmer Effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent rounded-2xl"
        animate={{
          x: isHovered ? ['-100%', '100%'] : '-100%',
        }}
        transition={{
          duration: 1.5,
          ease: "easeInOut",
        }}
      />
    </motion.div>
  );
};

export default PremiumParkingCard;
