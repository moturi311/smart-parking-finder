const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const ParkingSpot = require('../models/ParkingSpot');

// GET /api/booking - Get all bookings
router.get('/', async (req, res) => {
  try {
    const { status, limit = 50, page = 1 } = req.query;
    
    const query = status ? { status } : {};
    const skip = (page - 1) * limit;
    
    const bookings = await Booking.find(query)
      .populate('parkingSpotId', 'name location pricing')
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Booking.countDocuments(query);

    res.json({
      success: true,
      count: bookings.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: bookings
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch bookings'
    });
  }
});

// GET /api/booking/:id - Get single booking
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('parkingSpotId', 'name location pricing amenities features');
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: booking
    });
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch booking'
    });
  }
});

// POST /api/booking - Create new booking
router.post('/', async (req, res) => {
  try {
    const {
      parkingSpotId,
      customerInfo,
      vehicle,
      timeSlot,
      payment
    } = req.body;

    // Validate parking spot exists and is available
    const parkingSpot = await ParkingSpot.findById(parkingSpotId);
    if (!parkingSpot) {
      return res.status(404).json({
        success: false,
        error: 'Parking spot not found'
      });
    }

    if (parkingSpot.availability.available <= 0) {
      return res.status(400).json({
        success: false,
        error: 'No available spots at this location'
      });
    }

    // Calculate pricing
    const duration = (new Date(timeSlot.endTime) - new Date(timeSlot.startTime)) / (1000 * 60 * 60);
    const totalAmount = Math.ceil(duration * parkingSpot.pricing.hourly);

    // Generate QR code (simplified)
    const qrCode = `SP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Create booking
    const booking = new Booking({
      parkingSpotId,
      customerInfo,
      vehicle,
      timeSlot: {
        ...timeSlot,
        duration
      },
      pricing: {
        hourlyRate: parkingSpot.pricing.hourly,
        totalAmount,
        currency: 'KSH'
      },
      payment,
      qrCode
    });

    await booking.save();

    // Update parking spot availability
    await ParkingSpot.findByIdAndUpdate(parkingSpotId, {
      $inc: {
        'availability.available': -1,
        'availability.reserved': 1
      }
    });

    // Populate the booking for response
    await booking.populate('parkingSpotId', 'name location pricing');

    // Emit real-time updates
    req.io.emit('booking-created', booking);
    req.io.to('admin-room').emit('new-booking', booking);
    req.io.to('home-room').emit('availability-changed', {
      id: parkingSpotId,
      availability: {
        ...parkingSpot.availability,
        available: parkingSpot.availability.available - 1,
        reserved: parkingSpot.availability.reserved + 1
      }
    });

    res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking created successfully'
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to create booking'
    });
  }
});

// PUT /api/booking/:id - Update booking status
router.put('/:id', async (req, res) => {
  try {
    const { status, payment } = req.body;
    
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { 
        status,
        ...(payment && { payment }),
        updatedAt: Date.now()
      },
      { new: true, runValidators: true }
    ).populate('parkingSpotId', 'name location');

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    // Handle availability updates based on status change
    if (status === 'cancelled' || status === 'completed') {
      await ParkingSpot.findByIdAndUpdate(booking.parkingSpotId._id, {
        $inc: {
          'availability.available': 1,
          'availability.reserved': -1
        }
      });
    }

    // Emit real-time updates
    req.io.emit('booking-updated', booking);
    req.io.to('admin-room').emit('booking-status-changed', booking);

    res.json({
      success: true,
      data: booking,
      message: 'Booking updated successfully'
    });
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to update booking'
    });
  }
});

// POST /api/booking/:id/checkin - Check in to parking spot
router.post('/:id/checkin', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    if (booking.status !== 'active') {
      return res.status(400).json({
        success: false,
        error: 'Booking is not active'
      });
    }

    booking.checkIn = {
      time: new Date(),
      verified: true
    };
    
    await booking.save();

    // Emit real-time update
    req.io.emit('booking-checkin', {
      bookingId: booking._id,
      checkIn: booking.checkIn
    });

    res.json({
      success: true,
      data: booking,
      message: 'Check-in successful'
    });
  } catch (error) {
    console.error('Error during check-in:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check in'
    });
  }
});

// POST /api/booking/:id/checkout - Check out from parking spot
router.post('/:id/checkout', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    if (!booking.checkIn.verified) {
      return res.status(400).json({
        success: false,
        error: 'Must check in before checking out'
      });
    }

    booking.checkOut = {
      time: new Date(),
      verified: true
    };
    booking.status = 'completed';
    
    await booking.save();

    // Update parking spot availability
    await ParkingSpot.findByIdAndUpdate(booking.parkingSpotId, {
      $inc: {
        'availability.available': 1,
        'availability.reserved': -1
      }
    });

    // Emit real-time updates
    req.io.emit('booking-checkout', {
      bookingId: booking._id,
      checkOut: booking.checkOut
    });
    req.io.to('admin-room').emit('booking-completed', booking);

    res.json({
      success: true,
      data: booking,
      message: 'Check-out successful'
    });
  } catch (error) {
    console.error('Error during check-out:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check out'
    });
  }
});

// GET /api/booking/stats/summary - Get booking statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get today's stats
    const todayBookings = await Booking.countDocuments({
      createdAt: { $gte: today, $lt: tomorrow }
    });

    const todayRevenue = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: today, $lt: tomorrow },
          'payment.status': 'completed'
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$pricing.totalAmount' }
        }
      }
    ]);

    const activeBookings = await Booking.countDocuments({ status: 'active' });
    const completedBookings = await Booking.countDocuments({ status: 'completed' });

    res.json({
      success: true,
      data: {
        todayBookings,
        todayRevenue: todayRevenue[0]?.total || 0,
        activeBookings,
        completedBookings,
        currency: 'KSH'
      }
    });
  } catch (error) {
    console.error('Error fetching booking stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch booking statistics'
    });
  }
});

module.exports = router;
