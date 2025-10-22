import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useParking } from '../contexts/ParkingContext';
import { 
  Search, 
  MapPin, 
  Clock, 
  DollarSign, 
  Star, 
  Navigation,
  Filter,
  Zap,
  Shield,
  Car
} from 'lucide-react';
import PremiumParkingCard from '../components/PremiumParkingCard';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { parkingSpots, searchLocation, setSearchLocation, isLoading } = useParking();
  const [showFilters, setShowFilters] = useState(false);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.1,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <motion.header
        className="glass-card mx-4 mt-4 rounded-2xl p-6"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold gradient-text">Smart Parking</h1>
            <p className="text-gray-300 text-sm">Find your perfect spot</p>
          </div>
          <motion.button
            className="glass-button p-3 rounded-full"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/admin')}
          >
            <Car className="w-6 h-6 text-blue-400" />
          </motion.button>
        </div>
      </motion.header>

      {/* Search Section */}
      <motion.div
        className="px-4 mt-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          className="glass-card rounded-2xl p-6"
          variants={itemVariants}
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Where do you want to park?"
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              className="w-full bg-white/10 border border-white/20 rounded-xl pl-12 pr-16 py-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
            />
            <motion.button
              className="absolute right-2 top-1/2 transform -translate-y-1/2 glass-button p-2 rounded-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-5 h-5 text-blue-400" />
            </motion.button>
          </div>

          {/* Quick Actions */}
          <div className="flex space-x-4 mt-4">
            {[
              { icon: MapPin, label: "Nearby", color: "text-green-400" },
              { icon: DollarSign, label: "Cheapest", color: "text-yellow-400" },
              { icon: Clock, label: "Available", color: "text-blue-400" },
            ].map(({ icon: Icon, label, color }) => (
              <motion.button
                key={label}
                className="glass-button flex-1 py-3 rounded-xl flex items-center justify-center space-x-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className={`w-4 h-4 ${color}`} />
                <span className="text-sm text-gray-300">{label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Map Preview */}
        <motion.div
          className="glass-card rounded-2xl p-6 mt-6"
          variants={itemVariants}
          whileHover={{ scale: 1.01 }}
          onClick={() => navigate('/map')}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">Map View</h2>
            <Navigation className="w-5 h-5 text-blue-400" />
          </div>
          <div className="bg-gradient-to-br from-blue-900/50 to-purple-900/50 rounded-xl h-32 flex items-center justify-center relative overflow-hidden">
            {/* Animated Map Placeholder */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
              animate={{ x: [-100, 300] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
            />
            <MapPin className="w-8 h-8 text-blue-400" />
            <span className="ml-2 text-gray-300">Tap to view interactive map</span>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          className="grid grid-cols-3 gap-4 mt-6"
          variants={itemVariants}
        >
          {[
            { label: "Available", value: "247", icon: Car, color: "text-green-400" },
            { label: "Avg Price", value: "KSH 80/hr", icon: DollarSign, color: "text-yellow-400" },
            { label: "Rating", value: "4.8★", icon: Star, color: "text-purple-400" },
          ].map(({ label, value, icon: Icon, color }) => (
            <motion.div
              key={label}
              className="glass-card rounded-xl p-4 text-center"
              whileHover={{ scale: 1.05 }}
            >
              <Icon className={`w-6 h-6 ${color} mx-auto mb-2`} />
              <p className="text-lg font-bold text-white">{value}</p>
              <p className="text-xs text-gray-400">{label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Parking Spots List */}
        <motion.div
          className="mt-6"
          variants={itemVariants}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">Recommended Spots</h2>
            <motion.button
              className="text-blue-400 text-sm"
              whileHover={{ scale: 1.05 }}
            >
              View All
            </motion.button>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="glass-card rounded-xl p-4 shimmer">
                  <div className="h-20 bg-white/10 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {parkingSpots.slice(0, 3).map((spot, index) => (
                <motion.div
                  key={spot.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <PremiumParkingCard spot={spot} />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Premium Features Banner */}
        <motion.div
          className="glass-card rounded-2xl p-6 mt-6 bg-gradient-to-r from-blue-600/20 to-purple-600/20"
          variants={itemVariants}
          whileHover={{ scale: 1.01 }}
        >
          <div className="flex items-center space-x-4">
            <div className="glass-card rounded-full p-3">
              <Zap className="w-6 h-6 text-yellow-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white">Premium Features</h3>
              <p className="text-gray-300 text-sm">AI predictions, real-time updates, and more</p>
            </div>
            <motion.button
              className="glass-button px-4 py-2 rounded-lg text-sm"
              whileHover={{ scale: 1.05 }}
            >
              Upgrade
            </motion.button>
          </div>
        </motion.div>
      </motion.div>

      {/* Bottom Navigation */}
      <motion.nav
        className="fixed bottom-4 left-4 right-4 glass-card rounded-2xl p-4"
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <div className="flex justify-around">
          {[
            { icon: MapPin, label: "Home", active: true },
            { icon: Search, label: "Search" },
            { icon: Navigation, label: "Map" },
            { icon: Shield, label: "Profile" },
          ].map(({ icon: Icon, label, active }) => (
            <motion.button
              key={label}
              className={`flex flex-col items-center space-y-1 p-2 rounded-lg ${
                active ? 'text-blue-400' : 'text-gray-400'
              }`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{label}</span>
            </motion.button>
          ))}
        </div>
      </motion.nav>
    </div>
  );
};

export default HomePage;
