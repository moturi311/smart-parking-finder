const mongoose = require('mongoose');

const parkingSpotSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    lat: {
      type: Number,
      required: true
    },
    lng: {
      type: Number,
      required: true
    },
    address: {
      type: String,
      required: true,
      trim: true
    }
  },
  pricing: {
    hourly: {
      type: Number,
      required: true,
      min: 0
    },
    daily: {
      type: Number,
      required: true,
      min: 0
    },
    monthly: {
      type: Number,
      required: true,
      min: 0
    }
  },
  availability: {
    total: {
      type: Number,
      required: true,
      min: 0
    },
    available: {
      type: Number,
      required: true,
      min: 0
    },
    reserved: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  amenities: [{
    type: String,
    trim: true
  }],
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  reviews: {
    type: Number,
    default: 0,
    min: 0
  },
  distance: {
    type: Number,
    min: 0
  },
  features: {
    covered: {
      type: Boolean,
      default: false
    },
    security: {
      type: Boolean,
      default: false
    },
    evCharging: {
      type: Boolean,
      default: false
    },
    handicapAccessible: {
      type: Boolean,
      default: false
    }
  },
  images: [{
    type: String,
    trim: true
  }],
  isActive: {
    type: Boolean,
    default: true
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
parkingSpotSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Validate that available spots don't exceed total
parkingSpotSchema.pre('save', function(next) {
  if (this.availability.available > this.availability.total) {
    next(new Error('Available spots cannot exceed total spots'));
  }
  next();
});

module.exports = mongoose.model('ParkingSpot', parkingSpotSchema);
