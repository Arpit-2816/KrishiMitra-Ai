import mongoose from 'mongoose'

const analyticsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['crop_prediction', 'weather_check', 'market_view', 'soil_analysis', 'pest_detection', 'irrigation_schedule', 'farm_activity'],
    required: true
  },
  data: {
    // Dynamic data structure based on type
    cropPrediction: {
      predictedYield: Number,
      confidence: Number,
      actualYield: Number,
      accuracy: Number,
      cropType: String,
      location: {
        state: String,
        district: String,
        block: String,
        village: String
      },
      farmDetails: {
        area: Number,
        pastCrop: String,
        pastYield: Number
      },
      recommendations: [String],
      riskFactors: [String],
      timestamp: Date
    },
    weatherCheck: {
      location: String,
      temperature: Number,
      humidity: Number,
      rainfall: Number,
      alerts: [{
        type: String,
        severity: String,
        message: String,
        timestamp: Date
      }],
      recommendations: [String],
      timestamp: Date
    },
    marketView: {
      commodity: String,
      state: String,
      mandi: String,
      prices: {
        min: Number,
        modal: Number,
        max: Number
      },
      change: Number,
      trend: String,
      timestamp: Date
    },
    soilAnalysis: {
      location: String,
      npk: {
        nitrogen: Number,
        phosphorus: Number,
        potassium: Number
      },
      micronutrients: {
        iron: Number,
        magnesium: Number,
        zinc: Number,
        copper: Number
      },
      ph: Number,
      organicMatter: Number,
      recommendations: [String],
      timestamp: Date
    },
    pestDetection: {
      cropType: String,
      pestName: String,
      confidence: Number,
      severity: String,
      treatments: [String],
      imageUrl: String,
      timestamp: Date
    },
    irrigationSchedule: {
      cropType: String,
      area: Number,
      schedule: [{
        day: String,
        time: String,
        duration: Number,
        amount: Number
      }],
      waterUsage: Number,
      efficiency: Number,
      timestamp: Date
    },
    farmActivity: {
      activity: String,
      crop: String,
      area: Number,
      duration: Number,
      resources: [String],
      notes: String,
      timestamp: Date
    }
  },
  metadata: {
    userAgent: String,
    ipAddress: String,
    sessionId: String,
    deviceType: String,
    location: {
      lat: Number,
      lng: Number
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
}, {
  timestamps: true
})

// Indexes for better query performance
analyticsSchema.index({ userId: 1, type: 1, 'data.timestamp': -1 })

const Analytics = mongoose.model('Analytics', analyticsSchema)

export default Analytics
