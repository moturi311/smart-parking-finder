import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  MapPin, 
  DollarSign, 
  Car, 
  Save, 
  X,
  Eye,
  Shield,
  Zap,
  Accessibility
} from 'lucide-react';
import { ParkingSpot, useParking } from '../contexts/ParkingContext';
import { parkingAPI } from '../services/api';
import { useNotify } from './NotificationSystem';

interface ParkingLocationManagerProps {
  onClose?: () => void;
}

const ParkingLocationManager: React.FC<ParkingLocationManagerProps> = ({ onClose }) => {
  const { parkingSpots, refreshData } = useParking();
  const notify = useNotify();
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingSpot, setEditingSpot] = useState<ParkingSpot | null>(null);
  const [viewingSpot, setViewingSpot] = useState<ParkingSpot | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    lat: '',
    lng: '',
    hourlyPrice: '',
    dailyPrice: '',
    monthlyPrice: '',
    totalSpots: '',
    availableSpots: '',
    amenities: [] as string[],
    features: {
      covered: false,
      security: false,
      evCharging: false,
      handicapAccessible: false
    }
  });

  const availableAmenities = [
    'Security Guards',
    'Covered Parking',
    'CCTV Surveillance',
    '24/7 Access',
    'Car Wash Service',
    'Mobile Money Payment',
    'Wheelchair Access',
    'EV Charging Station',
    'Valet Service',
    'Restrooms'
  ];

  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      lat: '',
      lng: '',
      hourlyPrice: '',
      dailyPrice: '',
      monthlyPrice: '',
      totalSpots: '',
      availableSpots: '',
      amenities: [],
      features: {
        covered: false,
        security: false,
        evCharging: false,
        handicapAccessible: false
      }
    });
  };

  const handleEdit = (spot: ParkingSpot) => {
    setEditingSpot(spot);
    setFormData({
      name: spot.name,
      address: spot.location.address,
      lat: spot.location.lat.toString(),
      lng: spot.location.lng.toString(),
      hourlyPrice: spot.pricing.hourly.toString(),
      dailyPrice: spot.pricing.daily.toString(),
      monthlyPrice: spot.pricing.monthly.toString(),
      totalSpots: spot.availability.total.toString(),
      availableSpots: spot.availability.available.toString(),
      amenities: spot.amenities,
      features: {
        covered: spot.features.covered,
        security: spot.features.security,
        evCharging: spot.features.evCharging,
        handicapAccessible: spot.features.handicapAccessible,
      }
    });
    setIsAddingNew(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const spotData = {
        name: formData.name,
        location: {
          lat: parseFloat(formData.lat),
          lng: parseFloat(formData.lng),
          address: formData.address,
        },
        pricing: {
          hourly: parseInt(formData.hourlyPrice),
          daily: parseInt(formData.dailyPrice),
          monthly: parseInt(formData.monthlyPrice),
        },
        availability: {
          total: parseInt(formData.totalSpots),
          available: parseInt(formData.availableSpots),
          reserved: 0,
        },
        amenities: formData.amenities,
        features: {
          covered: formData.features.covered,
          security: formData.features.security,
          evCharging: formData.features.evCharging,
          handicapAccessible: formData.features.handicapAccessible,
        },
      };

      if (editingSpot) {
        // Update existing parking spot
        const response = await parkingAPI.update(editingSpot.id, spotData) as any;
        if (response && response.success) {
          notify.success('Parking Location Updated', 'Location updated successfully and changes are live!');
        }
      } else {
        // Create new parking spot
        const response = await parkingAPI.create(spotData) as any;
        if (response && response.success) {
          notify.success('Parking Location Created', 'New location added successfully and is now live!');
        }
      }

      // Refresh data to get latest from API
      await refreshData();
      
      setIsAddingNew(false);
      setEditingSpot(null);
      resetForm();
    } catch (error) {
      console.error('Error saving parking spot:', error);
      notify.error('Save Failed', 'Failed to save parking location. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (spotId: string) => {
    if (window.confirm('Are you sure you want to delete this parking location? This action cannot be undone.')) {
      setIsLoading(true);
      try {
        const response = await parkingAPI.delete(spotId) as any;
        if (response && response.success) {
          notify.success('Location Deleted', 'Parking location removed successfully');
          await refreshData();
        }
      } catch (error) {
        console.error('Error deleting parking spot:', error);
        notify.error('Delete Failed', 'Failed to delete parking location. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const toggleAmenity = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between mb-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div>
          <h2 className="text-2xl font-bold gradient-text">Parking Location Manager</h2>
          <p className="text-gray-400 text-sm">Add, edit, or remove parking locations</p>
        </div>
        <div className="flex items-center space-x-3">
          <motion.button
            className="glass-button px-4 py-2 rounded-xl flex items-center space-x-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsAddingNew(true)}
          >
            <Plus className="w-4 h-4" />
            <span>Add Location</span>
          </motion.button>
          {onClose && (
            <motion.button
              className="glass-card p-3 rounded-full"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
            >
              <X className="w-5 h-5 text-white" />
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Locations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {parkingSpots.map((spot, index) => (
          <motion.div
            key={spot.id}
            className="glass-card rounded-2xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02, y: -5 }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="glass-card rounded-full p-2">
                  <MapPin className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white text-sm">{spot.name}</h3>
                  <p className="text-xs text-gray-400 truncate">{spot.location.address}</p>
                </div>
              </div>
              <div className="flex items-center space-x-1">
                <motion.button
                  className="p-1 rounded-lg hover:bg-white/10"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setViewingSpot(spot)}
                >
                  <Eye className="w-4 h-4 text-gray-400" />
                </motion.button>
                <motion.button
                  className="p-1 rounded-lg hover:bg-white/10"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleEdit(spot)}
                >
                  <Edit3 className="w-4 h-4 text-blue-400" />
                </motion.button>
                <motion.button
                  className="p-1 rounded-lg hover:bg-white/10"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleDelete(spot.id)}
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </motion.button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Capacity:</span>
                <span className="text-white">{spot.availability.total} spots</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Hourly Rate:</span>
                <span className="text-green-400">KSH {spot.pricing.hourly}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Occupancy:</span>
                <span className="text-white">
                  {Math.round((spot.availability.total - spot.availability.available) / spot.availability.total * 100)}%
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-1 mt-3">
              {spot.features.covered && <Shield className="w-3 h-3 text-blue-400" />}
              {spot.features.security && <Shield className="w-3 h-3 text-green-400" />}
              {spot.features.evCharging && <Zap className="w-3 h-3 text-yellow-400" />}
              {spot.features.handicapAccessible && <Accessibility className="w-3 h-3 text-purple-400" />}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isAddingNew && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="glass-card rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">
                  {editingSpot ? 'Edit Location' : 'Add New Location'}
                </h3>
                <motion.button
                  className="p-2 rounded-full hover:bg-white/10"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    setIsAddingNew(false);
                    setEditingSpot(null);
                    resetForm();
                  }}
                >
                  <X className="w-5 h-5 text-gray-400" />
                </motion.button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Location Name
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full glass-card rounded-xl px-4 py-3 text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Westlands Square Parking"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Total Spots
                    </label>
                    <input
                      type="number"
                      value={formData.totalSpots}
                      onChange={(e) => setFormData(prev => ({ ...prev, totalSpots: e.target.value }))}
                      className="w-full glass-card rounded-xl px-4 py-3 text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-500"
                      placeholder="150"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Available Spots
                    </label>
                    <input
                      type="number"
                      value={formData.availableSpots}
                      onChange={(e) => setFormData(prev => ({ ...prev, availableSpots: e.target.value }))}
                      className="w-full glass-card rounded-xl px-4 py-3 text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-500"
                      placeholder="45"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                    className="w-full glass-card rounded-xl px-4 py-3 text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-500"
                    placeholder="Westlands Road, Nairobi, Kenya"
                    required
                  />
                </div>

                {/* Coordinates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Latitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={formData.lat}
                      onChange={(e) => setFormData(prev => ({ ...prev, lat: e.target.value }))}
                      className="w-full glass-card rounded-xl px-4 py-3 text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-500"
                      placeholder="-1.2676"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Longitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={formData.lng}
                      onChange={(e) => setFormData(prev => ({ ...prev, lng: e.target.value }))}
                      className="w-full glass-card rounded-xl px-4 py-3 text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-500"
                      placeholder="36.8108"
                      required
                    />
                  </div>
                </div>

                {/* Pricing */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Hourly Rate (KSH)
                    </label>
                    <input
                      type="number"
                      value={formData.hourlyPrice}
                      onChange={(e) => setFormData(prev => ({ ...prev, hourlyPrice: e.target.value }))}
                      className="w-full glass-card rounded-xl px-4 py-3 text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-500"
                      placeholder="100"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Daily Rate (KSH)
                    </label>
                    <input
                      type="number"
                      value={formData.dailyPrice}
                      onChange={(e) => setFormData(prev => ({ ...prev, dailyPrice: e.target.value }))}
                      className="w-full glass-card rounded-xl px-4 py-3 text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-500"
                      placeholder="500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Monthly Rate (KSH)
                    </label>
                    <input
                      type="number"
                      value={formData.monthlyPrice}
                      onChange={(e) => setFormData(prev => ({ ...prev, monthlyPrice: e.target.value }))}
                      className="w-full glass-card rounded-xl px-4 py-3 text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-500"
                      placeholder="3000"
                      required
                    />
                  </div>
                </div>

                {/* Features */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Features
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { key: 'covered', label: 'Covered', icon: Shield },
                      { key: 'security', label: 'Security', icon: Shield },
                      { key: 'evCharging', label: 'EV Charging', icon: Zap },
                      { key: 'handicapAccessible', label: 'Accessible', icon: Accessibility }
                    ].map(({ key, label, icon: Icon }) => (
                      <label key={key} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.features[key as keyof typeof formData.features]}
                          onChange={(e) => setFormData(prev => ({ 
                            ...prev, 
                            features: { 
                              ...prev.features, 
                              [key]: e.target.checked 
                            } 
                          }))}
                          className="rounded border-gray-600 text-blue-500 focus:ring-blue-500"
                        />
                        <Icon className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-300">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Amenities */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Amenities
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {availableAmenities.map((amenity) => (
                      <motion.button
                        key={amenity}
                        type="button"
                        className={`p-2 rounded-lg text-sm ${
                          formData.amenities.includes(amenity)
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : 'glass-card text-gray-400 hover:text-white'
                        }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => toggleAmenity(amenity)}
                      >
                        {amenity}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex items-center justify-end space-x-3 pt-4">
                  <motion.button
                    type="button"
                    className="glass-button px-6 py-3 rounded-xl"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setIsAddingNew(false);
                      setEditingSpot(null);
                      resetForm();
                    }}
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    type="submit"
                    className="bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-3 rounded-xl text-white font-medium flex items-center space-x-2"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingSpot ? 'Update' : 'Create'} Location</span>
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Modal */}
      <AnimatePresence>
        {viewingSpot && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="glass-card rounded-2xl p-6 w-full max-w-md"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">{viewingSpot.name}</h3>
                <motion.button
                  className="p-2 rounded-full hover:bg-white/10"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setViewingSpot(null)}
                >
                  <X className="w-5 h-5 text-gray-400" />
                </motion.button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-gray-300">{viewingSpot.location.address}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Car className="w-4 h-4 text-green-400" />
                  <span className="text-sm text-gray-300">{viewingSpot.availability.total} total spots</span>
                </div>
                <div className="flex items-center space-x-2">
                  <DollarSign className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm text-gray-300">KSH {viewingSpot.pricing.hourly}/hour</span>
                </div>
              </div>

              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-300 mb-2">Amenities</h4>
                <div className="flex flex-wrap gap-1">
                  {viewingSpot.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ParkingLocationManager;
