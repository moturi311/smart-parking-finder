const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  metrics: {
    totalRevenue: {
      type: Number,
      default: 0,
      min: 0
    },
    totalBookings: {
      type: Number,
      default: 0,
      min: 0
    },
    occupancyRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    avgDuration: {
      type: Number,
      default: 0,
      min: 0
    },
    revenueChange: {
      type: Number,
      default: 0
    },
    bookingsChange: {
      type: Number,
      default: 0
    },
    occupancyChange: {
      type: Number,
      default: 0
    },
    durationChange: {
      type: Number,
      default: 0
    }
  },
  hourlyData: [{
    hour: {
      type: Number,
      min: 0,
      max: 23
    },
    revenue: {
      type: Number,
      default: 0
    },
    bookings: {
      type: Number,
      default: 0
    },
    occupancy: {
      type: Number,
      default: 0
    }
  }],
  locationStats: [{
    parkingSpotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingSpot'
    },
    name: String,
    revenue: {
      type: Number,
      default: 0
    },
    bookings: {
      type: Number,
      default: 0
    },
    occupancyRate: {
      type: Number,
      default: 0
    },
    avgRating: {
      type: Number,
      default: 0
    }
  }],
  paymentMethods: {
    mpesa: {
      count: { type: Number, default: 0 },
      amount: { type: Number, default: 0 }
    },
    airtel: {
      count: { type: Number, default: 0 },
      amount: { type: Number, default: 0 }
    },
    card: {
      count: { type: Number, default: 0 },
      amount: { type: Number, default: 0 }
    },
    cash: {
      count: { type: Number, default: 0 },
      amount: { type: Number, default: 0 }
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
analyticsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for efficient date queries
analyticsSchema.index({ date: -1 });

module.exports = mongoose.model('Analytics', analyticsSchema);
