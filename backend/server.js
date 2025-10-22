const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { createServer } = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

// Import models
const ParkingSpot = require('./models/ParkingSpot');
const Booking = require('./models/Booking');
const Analytics = require('./models/Analytics');

// Import routes
const parkingRoutes = require('./routes/parking');
const bookingRoutes = require('./routes/booking');
const analyticsRoutes = require('./routes/analytics');

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3001", "http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-parking-nairobi';

// Middleware
app.use(cors({
  origin: ["http://localhost:3001", "http://localhost:3000"],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB - Smart Parking Nairobi Database');
  initializeData();
})
.catch((error) => {
  console.error('❌ MongoDB connection error:', error);
  process.exit(1);
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('👤 Client connected:', socket.id);

  // Join admin room for real-time updates
  socket.on('join-admin', () => {
    socket.join('admin-room');
    console.log('🔧 Admin joined room:', socket.id);
  });

  // Join home room for real-time updates
  socket.on('join-home', () => {
    socket.join('home-room');
    console.log('🏠 Home user joined room:', socket.id);
  });

  socket.on('disconnect', () => {
    console.log('👋 Client disconnected:', socket.id);
  });
});

// Make io available to routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/parking', parkingRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Smart Parking Nairobi API is running',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('❌ Server Error:', error);
  res.status(500).json({ 
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Initialize sample data
async function initializeData() {
  try {
    const count = await ParkingSpot.countDocuments();
    if (count === 0) {
      console.log('🔄 Initializing sample parking data...');
      
      const sampleSpots = [
        {
          name: 'Westlands Square Parking',
          location: {
            lat: -1.2676,
            lng: 36.8108,
            address: 'Westlands Road, Nairobi, Kenya'
          },
          pricing: {
            hourly: 75,
            daily: 400,
            monthly: 2500
          },
          availability: {
            total: 150,
            available: 45,
            reserved: 8
          },
          amenities: ['Security Guards', 'CCTV Surveillance', 'Covered Parking', '24/7 Access'],
          rating: 4.2,
          reviews: 156,
          distance: 0.8,
          features: {
            covered: true,
            security: true,
            evCharging: false,
            handicapAccessible: true
          },
          images: [
            'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
            'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400'
          ]
        },
        {
          name: 'KICC Underground Garage',
          location: {
            lat: -1.2921,
            lng: 36.8219,
            address: 'Harambee Avenue, Nairobi, Kenya'
          },
          pricing: {
            hourly: 100,
            daily: 600,
            monthly: 3500
          },
          availability: {
            total: 200,
            available: 67,
            reserved: 12
          },
          amenities: ['Security Guards', 'CCTV Surveillance', 'Car Wash Service', 'Mobile Money Payment'],
          rating: 4.5,
          reviews: 289,
          distance: 0.2,
          features: {
            covered: true,
            security: true,
            evCharging: true,
            handicapAccessible: true
          },
          images: [
            'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400'
          ]
        },
        {
          name: 'Sarit Centre Parking',
          location: {
            lat: -1.2630,
            lng: 36.7890,
            address: 'Karuna Road, Westlands, Nairobi'
          },
          pricing: {
            hourly: 60,
            daily: 350,
            monthly: 2200
          },
          availability: {
            total: 300,
            available: 89,
            reserved: 15
          },
          amenities: ['CCTV Surveillance', 'Covered Parking', 'Car Wash Service', 'Wheelchair Access'],
          rating: 4.1,
          reviews: 203,
          distance: 1.2,
          features: {
            covered: true,
            security: true,
            evCharging: false,
            handicapAccessible: true
          },
          images: [
            'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400'
          ]
        },
        {
          name: 'Village Market Lot',
          location: {
            lat: -1.2320,
            lng: 36.8050,
            address: 'Limuru Road, Gigiri, Nairobi'
          },
          pricing: {
            hourly: 80,
            daily: 450,
            monthly: 2800
          },
          availability: {
            total: 120,
            available: 34,
            reserved: 6
          },
          amenities: ['Security Guards', 'CCTV Surveillance', '24/7 Access', 'Mobile Money Payment'],
          rating: 4.3,
          reviews: 178,
          distance: 2.1,
          features: {
            covered: false,
            security: true,
            evCharging: true,
            handicapAccessible: false
          },
          images: [
            'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400'
          ]
        },
        {
          name: 'CBD Plaza Garage',
          location: {
            lat: -1.2864,
            lng: 36.8172,
            address: 'Moi Avenue, Nairobi CBD, Kenya'
          },
          pricing: {
            hourly: 120,
            daily: 700,
            monthly: 4000
          },
          availability: {
            total: 80,
            available: 12,
            reserved: 4
          },
          amenities: ['Security Guards', 'CCTV Surveillance', 'Car Wash Service', 'Wheelchair Access'],
          rating: 4.0,
          reviews: 134,
          distance: 0.5,
          features: {
            covered: true,
            security: true,
            evCharging: false,
            handicapAccessible: true
          },
          images: [
            'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400'
          ]
        }
      ];

      await ParkingSpot.insertMany(sampleSpots);
      console.log('✅ Sample parking data initialized');
    }
  } catch (error) {
    console.error('❌ Error initializing data:', error);
  }
}

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Smart Parking Nairobi API running on port ${PORT}`);
  console.log(`📊 Admin Dashboard: http://localhost:3001/admin`);
  console.log(`🏠 Home Page: http://localhost:3001/home`);
  console.log(`🗺️ Map View: http://localhost:3001/map`);
});

module.exports = { app, io };
