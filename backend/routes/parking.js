const express = require('express');
const router = express.Router();
const ParkingSpot = require('../models/ParkingSpot');

// GET /api/parking - Get all parking spots
router.get('/', async (req, res) => {
  try {
    const { active = true, limit = 50 } = req.query;
    
    const query = active === 'true' ? { isActive: true } : {};
    const parkingSpots = await ParkingSpot.find(query)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: parkingSpots.length,
      data: parkingSpots
    });
  } catch (error) {
    console.error('Error fetching parking spots:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch parking spots'
    });
  }
});

// GET /api/parking/:id - Get single parking spot
router.get('/:id', async (req, res) => {
  try {
    const parkingSpot = await ParkingSpot.findById(req.params.id);
    
    if (!parkingSpot) {
      return res.status(404).json({
        success: false,
        error: 'Parking spot not found'
      });
    }

    res.json({
      success: true,
      data: parkingSpot
    });
  } catch (error) {
    console.error('Error fetching parking spot:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch parking spot'
    });
  }
});

// POST /api/parking - Create new parking spot (Admin only)
router.post('/', async (req, res) => {
  try {
    const parkingSpot = new ParkingSpot(req.body);
    await parkingSpot.save();

    // Emit real-time update to all connected clients
    req.io.emit('parking-spot-created', parkingSpot);
    
    // Emit specific update to home page
    req.io.to('home-room').emit('parking-data-updated', {
      type: 'created',
      data: parkingSpot
    });

    res.status(201).json({
      success: true,
      data: parkingSpot,
      message: 'Parking spot created successfully'
    });
  } catch (error) {
    console.error('Error creating parking spot:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to create parking spot'
    });
  }
});

// PUT /api/parking/:id - Update parking spot (Admin only)
router.put('/:id', async (req, res) => {
  try {
    const parkingSpot = await ParkingSpot.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!parkingSpot) {
      return res.status(404).json({
        success: false,
        error: 'Parking spot not found'
      });
    }

    // Emit real-time update to all connected clients
    req.io.emit('parking-spot-updated', parkingSpot);
    
    // Emit specific update to home page
    req.io.to('home-room').emit('parking-data-updated', {
      type: 'updated',
      data: parkingSpot
    });

    res.json({
      success: true,
      data: parkingSpot,
      message: 'Parking spot updated successfully'
    });
  } catch (error) {
    console.error('Error updating parking spot:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to update parking spot'
    });
  }
});

// PATCH /api/parking/:id/availability - Update availability only
router.patch('/:id/availability', async (req, res) => {
  try {
    const { available, reserved } = req.body;
    
    const parkingSpot = await ParkingSpot.findByIdAndUpdate(
      req.params.id,
      { 
        'availability.available': available,
        'availability.reserved': reserved,
        updatedAt: Date.now()
      },
      { new: true, runValidators: true }
    );

    if (!parkingSpot) {
      return res.status(404).json({
        success: false,
        error: 'Parking spot not found'
      });
    }

    // Emit real-time availability update
    req.io.emit('availability-updated', {
      id: parkingSpot._id,
      availability: parkingSpot.availability
    });
    
    // Emit to home page for live updates
    req.io.to('home-room').emit('availability-changed', {
      id: parkingSpot._id,
      availability: parkingSpot.availability
    });

    res.json({
      success: true,
      data: parkingSpot,
      message: 'Availability updated successfully'
    });
  } catch (error) {
    console.error('Error updating availability:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to update availability'
    });
  }
});

// PATCH /api/parking/:id/pricing - Update pricing only
router.patch('/:id/pricing', async (req, res) => {
  try {
    const { hourly, daily, monthly } = req.body;
    
    const parkingSpot = await ParkingSpot.findByIdAndUpdate(
      req.params.id,
      { 
        'pricing.hourly': hourly,
        'pricing.daily': daily,
        'pricing.monthly': monthly,
        updatedAt: Date.now()
      },
      { new: true, runValidators: true }
    );

    if (!parkingSpot) {
      return res.status(404).json({
        success: false,
        error: 'Parking spot not found'
      });
    }

    // Emit real-time pricing update
    req.io.emit('pricing-updated', {
      id: parkingSpot._id,
      pricing: parkingSpot.pricing
    });
    
    // Emit to home page for live updates
    req.io.to('home-room').emit('pricing-changed', {
      id: parkingSpot._id,
      pricing: parkingSpot.pricing
    });

    res.json({
      success: true,
      data: parkingSpot,
      message: 'Pricing updated successfully'
    });
  } catch (error) {
    console.error('Error updating pricing:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to update pricing'
    });
  }
});

// DELETE /api/parking/:id - Delete parking spot (Admin only)
router.delete('/:id', async (req, res) => {
  try {
    const parkingSpot = await ParkingSpot.findByIdAndDelete(req.params.id);

    if (!parkingSpot) {
      return res.status(404).json({
        success: false,
        error: 'Parking spot not found'
      });
    }

    // Emit real-time update to all connected clients
    req.io.emit('parking-spot-deleted', { id: req.params.id });
    
    // Emit specific update to home page
    req.io.to('home-room').emit('parking-data-updated', {
      type: 'deleted',
      id: req.params.id
    });

    res.json({
      success: true,
      message: 'Parking spot deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting parking spot:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete parking spot'
    });
  }
});

// GET /api/parking/search/nearby - Search nearby parking spots
router.get('/search/nearby', async (req, res) => {
  try {
    const { lat, lng, radius = 5 } = req.query;
    
    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        error: 'Latitude and longitude are required'
      });
    }

    // Simple distance calculation (for demo purposes)
    // In production, use MongoDB geospatial queries
    const parkingSpots = await ParkingSpot.find({ isActive: true });
    
    const nearbySpots = parkingSpots.filter(spot => {
      const distance = calculateDistance(
        parseFloat(lat), 
        parseFloat(lng), 
        spot.location.lat, 
        spot.location.lng
      );
      return distance <= parseFloat(radius);
    });

    res.json({
      success: true,
      count: nearbySpots.length,
      data: nearbySpots
    });
  } catch (error) {
    console.error('Error searching nearby spots:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search nearby parking spots'
    });
  }
});

// Helper function to calculate distance between two points
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c; // Distance in kilometers
  return d;
}

function deg2rad(deg) {
  return deg * (Math.PI/180);
}

module.exports = router;
