import axios from 'axios';
import io from 'socket.io-client';

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

// Create axios instance
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Socket.IO connection
let socket = null;

export const initializeSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });
    
    socket.on('connect', () => {
      console.log('🔌 Connected to Smart Parking API');
    });
    
    socket.on('disconnect', () => {
      console.log('🔌 Disconnected from Smart Parking API');
    });
    
    socket.on('connect_error', (error) => {
      console.error('🔌 Socket connection error:', error);
    });
  }
  return socket;
};

export const getSocket = () => socket;

// API Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// API Response interceptor
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error.response?.data || error);
  }
);

// Parking Spots API
export const parkingAPI = {
  // Get all parking spots
  getAll: async (params = {}) => {
    return await api.get('/parking', { params });
  },

  // Get single parking spot
  getById: async (id) => {
    return await api.get(`/parking/${id}`);
  },

  // Create new parking spot (Admin)
  create: async (data) => {
    return await api.post('/parking', data);
  },

  // Update parking spot (Admin)
  update: async (id, data) => {
    return await api.put(`/parking/${id}`, data);
  },

  // Update availability only
  updateAvailability: async (id, availability) => {
    return await api.patch(`/parking/${id}/availability`, availability);
  },

  // Update pricing only
  updatePricing: async (id, pricing) => {
    return await api.patch(`/parking/${id}/pricing`, pricing);
  },

  // Delete parking spot (Admin)
  delete: async (id) => {
    return await api.delete(`/parking/${id}`);
  },

  // Search nearby parking spots
  searchNearby: async (lat, lng, radius = 5) => {
    return await api.get('/parking/search/nearby', {
      params: { lat, lng, radius }
    });
  },
};

// Bookings API
export const bookingAPI = {
  // Get all bookings
  getAll: async (params = {}) => {
    return await api.get('/booking', { params });
  },

  // Get single booking
  getById: async (id) => {
    return await api.get(`/booking/${id}`);
  },

  // Create new booking
  create: async (data) => {
    return await api.post('/booking', data);
  },

  // Update booking status
  update: async (id, data) => {
    return await api.put(`/booking/${id}`, data);
  },

  // Check in to parking spot
  checkIn: async (id) => {
    return await api.post(`/booking/${id}/checkin`);
  },

  // Check out from parking spot
  checkOut: async (id) => {
    return await api.post(`/booking/${id}/checkout`);
  },

  // Get booking statistics
  getStats: async () => {
    return await api.get('/booking/stats/summary');
  },
};

// Analytics API
export const analyticsAPI = {
  // Get dashboard analytics
  getDashboard: async () => {
    return await api.get('/analytics/dashboard');
  },

  // Get revenue analytics
  getRevenue: async (period = '7d') => {
    return await api.get('/analytics/revenue', { params: { period } });
  },

  // Get occupancy analytics
  getOccupancy: async () => {
    return await api.get('/analytics/occupancy');
  },

  // Trigger analytics update
  triggerUpdate: async () => {
    return await api.post('/analytics/update');
  },
};

// Health check
export const healthCheck = async () => {
  try {
    return await api.get('/health');
  } catch (error) {
    throw new Error('Backend API is not available');
  }
};

// Socket event helpers
export const socketEvents = {
  // Join rooms
  joinAdmin: () => {
    if (socket) socket.emit('join-admin');
  },
  
  joinHome: () => {
    if (socket) socket.emit('join-home');
  },

  // Listen to events
  onParkingUpdated: (callback) => {
    if (socket) socket.on('parking-data-updated', callback);
  },

  onAvailabilityChanged: (callback) => {
    if (socket) socket.on('availability-changed', callback);
  },

  onPricingChanged: (callback) => {
    if (socket) socket.on('pricing-changed', callback);
  },

  onAnalyticsUpdated: (callback) => {
    if (socket) socket.on('analytics-updated', callback);
  },

  onStatsUpdated: (callback) => {
    if (socket) socket.on('stats-updated', callback);
  },

  onBookingCreated: (callback) => {
    if (socket) socket.on('booking-created', callback);
  },

  onNewBooking: (callback) => {
    if (socket) socket.on('new-booking', callback);
  },

  // Remove listeners
  off: (event, callback) => {
    if (socket) socket.off(event, callback);
  },

  // Remove all listeners
  removeAllListeners: () => {
    if (socket) socket.removeAllListeners();
  },
};

export default api;
