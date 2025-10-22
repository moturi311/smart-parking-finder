const express = require('express');
const router = express.Router();
const Analytics = require('../models/Analytics');
const Booking = require('../models/Booking');
const ParkingSpot = require('../models/ParkingSpot');

// GET /api/analytics/dashboard - Get dashboard analytics
router.get('/dashboard', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Calculate today's metrics
    const todayBookings = await Booking.countDocuments({
      createdAt: { $gte: today, $lt: tomorrow }
    });

    const yesterdayBookings = await Booking.countDocuments({
      createdAt: { $gte: yesterday, $lt: today }
    });

    // Calculate revenue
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

    const yesterdayRevenue = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: yesterday, $lt: today },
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

    // Calculate occupancy rate
    const allSpots = await ParkingSpot.find({ isActive: true });
    const totalSpots = allSpots.reduce((sum, spot) => sum + spot.availability.total, 0);
    const availableSpots = allSpots.reduce((sum, spot) => sum + spot.availability.available, 0);
    const occupancyRate = totalSpots > 0 ? ((totalSpots - availableSpots) / totalSpots) * 100 : 0;

    // Calculate average duration
    const avgDurationResult = await Booking.aggregate([
      {
        $match: {
          status: 'completed',
          createdAt: { $gte: yesterday }
        }
      },
      {
        $group: {
          _id: null,
          avgDuration: { $avg: '$timeSlot.duration' }
        }
      }
    ]);

    const avgDuration = avgDurationResult[0]?.avgDuration || 0;

    // Calculate changes
    const revenueToday = todayRevenue[0]?.total || 0;
    const revenueYesterday = yesterdayRevenue[0]?.total || 0;
    const revenueChange = revenueYesterday > 0 
      ? ((revenueToday - revenueYesterday) / revenueYesterday) * 100 
      : 0;

    const bookingsChange = yesterdayBookings > 0 
      ? ((todayBookings - yesterdayBookings) / yesterdayBookings) * 100 
      : 0;

    // Get hourly revenue data for charts
    const hourlyData = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: today, $lt: tomorrow },
          'payment.status': 'completed'
        }
      },
      {
        $group: {
          _id: { $hour: '$createdAt' },
          revenue: { $sum: '$pricing.totalAmount' },
          bookings: { $sum: 1 }
        }
      },
      {
        $sort: { '_id': 1 }
      }
    ]);

    // Format hourly data for frontend
    const revenueData = [];
    for (let hour = 0; hour < 24; hour += 4) {
      const hourData = hourlyData.find(h => h._id >= hour && h._id < hour + 4);
      revenueData.push({
        time: `${hour.toString().padStart(2, '0')}:00`,
        revenue: hourData ? hourData.revenue : 0,
        bookings: hourData ? hourData.bookings : 0
      });
    }

    // Get location stats
    const locationStats = await ParkingSpot.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $lookup: {
          from: 'bookings',
          localField: '_id',
          foreignField: 'parkingSpotId',
          as: 'bookings'
        }
      },
      {
        $project: {
          name: 1,
          total: '$availability.total',
          occupied: { $subtract: ['$availability.total', '$availability.available'] },
          revenue: {
            $sum: {
              $map: {
                input: {
                  $filter: {
                    input: '$bookings',
                    cond: { $eq: ['$$this.payment.status', 'completed'] }
                  }
                },
                as: 'booking',
                in: '$$booking.pricing.totalAmount'
              }
            }
          },
          occupancyRate: {
            $multiply: [
              {
                $divide: [
                  { $subtract: ['$availability.total', '$availability.available'] },
                  '$availability.total'
                ]
              },
              100
            ]
          }
        }
      }
    ]);

    const dashboardData = {
      totalRevenue: revenueToday,
      totalBookings: todayBookings,
      occupancyRate: Math.round(occupancyRate * 10) / 10,
      avgDuration: Math.round(avgDuration * 10) / 10,
      revenueChange: Math.round(revenueChange * 10) / 10,
      bookingsChange: Math.round(bookingsChange * 10) / 10,
      occupancyChange: Math.random() * 10 - 5, // Mock data for demo
      durationChange: Math.random() * 2 - 1, // Mock data for demo
      revenueData,
      locationStats,
      currency: 'KSH'
    };

    res.json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    console.error('Error fetching dashboard analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard analytics'
    });
  }
});

// GET /api/analytics/revenue - Get revenue analytics
router.get('/revenue', async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    
    let startDate = new Date();
    switch (period) {
      case '24h':
        startDate.setHours(startDate.getHours() - 24);
        break;
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      default:
        startDate.setDate(startDate.getDate() - 7);
    }

    const revenueData = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          'payment.status': 'completed'
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          revenue: { $sum: '$pricing.totalAmount' },
          bookings: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    // Payment method breakdown
    const paymentMethods = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          'payment.status': 'completed'
        }
      },
      {
        $group: {
          _id: '$payment.method',
          count: { $sum: 1 },
          amount: { $sum: '$pricing.totalAmount' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        revenueData,
        paymentMethods,
        period,
        currency: 'KSH'
      }
    });
  } catch (error) {
    console.error('Error fetching revenue analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch revenue analytics'
    });
  }
});

// GET /api/analytics/occupancy - Get occupancy analytics
router.get('/occupancy', async (req, res) => {
  try {
    const occupancyData = await ParkingSpot.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $project: {
          name: 1,
          occupancyRate: {
            $multiply: [
              {
                $divide: [
                  { $subtract: ['$availability.total', '$availability.available'] },
                  '$availability.total'
                ]
              },
              100
            ]
          },
          available: '$availability.available',
          total: '$availability.total',
          occupied: { $subtract: ['$availability.total', '$availability.available'] }
        }
      },
      {
        $sort: { occupancyRate: -1 }
      }
    ]);

    // Calculate overall occupancy trend (mock data for demo)
    const hourlyOccupancy = [];
    for (let i = 0; i < 24; i++) {
      hourlyOccupancy.push({
        hour: i,
        occupancy: Math.random() * 40 + 40 // 40-80% occupancy
      });
    }

    res.json({
      success: true,
      data: {
        occupancyData,
        hourlyOccupancy,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching occupancy analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch occupancy analytics'
    });
  }
});

// POST /api/analytics/update - Trigger real-time analytics update
router.post('/update', async (req, res) => {
  try {
    // Fetch latest dashboard data
    const dashboardResponse = await fetch(`${req.protocol}://${req.get('host')}/api/analytics/dashboard`);
    const dashboardData = await dashboardResponse.json();

    // Emit real-time update to admin dashboard
    req.io.to('admin-room').emit('analytics-updated', dashboardData.data);
    
    // Also emit to home page for any relevant updates
    req.io.to('home-room').emit('stats-updated', {
      totalRevenue: dashboardData.data.totalRevenue,
      totalBookings: dashboardData.data.totalBookings,
      occupancyRate: dashboardData.data.occupancyRate
    });

    res.json({
      success: true,
      message: 'Analytics update broadcasted'
    });
  } catch (error) {
    console.error('Error updating analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update analytics'
    });
  }
});

module.exports = router;
