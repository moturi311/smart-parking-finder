const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  parkingSpotId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ParkingSpot',
    required: true
  },
  customerInfo: {
    name: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      trim: true
    }
  },
  vehicle: {
    type: {
      type: String,
      required: true,
      enum: ['sedan', 'suv', 'matatu', 'motorcycle', 'truck']
    },
    plateNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },
    model: {
      type: String,
      trim: true
    }
  },
  timeSlot: {
    startTime: {
      type: Date,
      required: true
    },
    endTime: {
      type: Date,
      required: true
    },
    duration: {
      type: Number, // in hours
      required: true
    }
  },
  pricing: {
    hourlyRate: {
      type: Number,
      required: true
    },
    totalAmount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'KSH'
    }
  },
  payment: {
    method: {
      type: String,
      required: true,
      enum: ['mpesa', 'airtel', 'card', 'cash']
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    transactionId: {
      type: String,
      trim: true
    },
    paidAt: {
      type: Date
    }
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled', 'no-show'],
    default: 'active'
  },
  qrCode: {
    type: String,
    trim: true
  },
  checkIn: {
    time: Date,
    verified: {
      type: Boolean,
      default: false
    }
  },
  checkOut: {
    time: Date,
    verified: {
      type: Boolean,
      default: false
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
bookingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Validate booking time
bookingSchema.pre('save', function(next) {
  if (this.timeSlot.startTime >= this.timeSlot.endTime) {
    next(new Error('End time must be after start time'));
  }
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
