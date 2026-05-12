import mongoose from 'mongoose';

const irrigationScheduleSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  location: {
    state: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'State',
      required: true
    },
    district: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'District',
      required: true
    },
    ward: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ward',
      required: true
    }
  },
  farmInfo: {
    totalArea: {
      type: Number,
      required: true
    },
    cropType: {
      type: String,
      required: true
    },
    soilType: {
      type: String,
      required: true
    },
    growthStage: {
      type: String,
      enum: ['initial', 'development', 'mid-season', 'late-season'],
      required: true
    },
    plantingDate: {
      type: Date,
      required: true
    }
  },
  waterSource: {
    type: {
      type: String,
      enum: ['well', 'borewell', 'canal', 'tank', 'river', 'drip', 'sprinkler'],
      required: true
    },
    availability: {
      type: String,
      enum: ['abundant', 'sufficient', 'limited', 'scarce'],
      required: true
    },
    quality: {
      type: String,
      enum: ['excellent', 'good', 'moderate', 'poor']
    }
  },
  schedule: [{
    date: {
      type: Date,
      required: true
    },
    time: {
      type: String,
      required: true
    },
    duration: {
      type: Number,
      required: true
    },
    area: Number,
    method: {
      type: String,
      enum: ['flood', 'furrow', 'drip', 'sprinkler', 'basin'],
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    purpose: {
      type: String,
      enum: ['pre-planting', 'germination', 'vegetative', 'flowering', 'fruiting', 'harvest'],
      required: true
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'skipped', 'cancelled'],
      default: 'scheduled'
    },
    notes: String
  }],
  recommendations: {
    frequency: {
      type: String,
      required: true
    },
    totalWaterRequirement: {
      type: Number,
      required: true
    },
    efficiency: {
      type: String,
      enum: ['poor', 'fair', 'good', 'excellent'],
      required: true
    },
    bestTime: {
      type: String,
      required: true
    },
    precautions: [String],
    weatherAdjustments: String
  },
  weatherConsiderations: {
    rainfallForecast: Number,
    temperature: Number,
    humidity: Number,
    windSpeed: Number,
    evaporationRate: Number
  },
  createdDate: {
    type: Date,
    default: Date.now,
    index: true
  },
  validUntil: {
    type: Date,
    default: function() {
      return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // Valid for 30 days
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for user-specific queries
irrigationScheduleSchema.index({ user: 1, createdDate: -1 });

export default mongoose.model('IrrigationSchedule', irrigationScheduleSchema);
