import mongoose from 'mongoose';

const marketPriceSchema = new mongoose.Schema({
  commodity: {
    type: String,
    required: true,
    index: true
  },
  location: {
    mandi: {
      type: String,
      required: true,
      index: true
    },
    state: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'State',
      required: true,
      index: true
    },
    district: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'District',
      required: true,
      index: true
    }
  },
  prices: {
    min: {
      type: Number,
      required: true
    },
    max: {
      type: Number,
      required: true
    },
    modal: {
      type: Number,
      required: true
    },
    previous: {
      min: Number,
      max: Number,
      modal: Number
    }
  },
  changes: {
    modal: {
      type: Number,
      required: true
    },
    min: Number,
    max: Number,
    percentage: Number
  },
  priceHistory: [{
    date: {
      type: Date,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    volume: Number
  }],
  quality: {
    grade: String,
    moisture: Number,
   杂质: Number
  },
  marketInfo: {
    arrival: {
      type: Number,
      default: 0
    },
    demand: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    trend: {
      type: String,
      enum: ['rising', 'falling', 'stable'],
      default: 'stable'
    }
  },
  category: {
    type: String,
    enum: ['cereals', 'pulses', 'vegetables', 'fruits', 'spices', 'fibers', 'others'],
    required: true
  },
  unit: {
    type: String,
    required: true,
    default: 'quintal'
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
    index: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
marketPriceSchema.index({ commodity: 1, 'location.state': 1, lastUpdated: -1 });
marketPriceSchema.index({ 'location.mandi': 1, commodity: 1, lastUpdated: -1 });

export default mongoose.model('MarketPrice', marketPriceSchema);
