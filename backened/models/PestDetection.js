import mongoose from 'mongoose';

const pestDetectionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  crop: {
    type: String,
    required: true
  },
  imageData: {
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    mimeType: String,
    url: String
  },
  detectedPests: [{
    name: {
      type: String,
      required: true
    },
    scientificName: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    description: String,
    symptoms: [String],
    affectedArea: {
      type: String,
      enum: ['leaf', 'stem', 'root', 'fruit', 'flower', 'entire'],
      required: true
    }
  }],
  recommendations: {
    immediate: [String],
    shortTerm: [String],
    longTerm: [String],
    treatments: [{
      name: String,
      dosage: String,
      application: String,
      timing: String,
      precautions: [String]
    }],
    prevention: [String],
    monitoring: [String]
  },
  environmentalFactors: {
    weather: {
      type: String,
      enum: ['hot-humid', 'hot-dry', 'cool-humid', 'cool-dry', 'normal']
    },
    season: {
      type: String,
      enum: ['kharif', 'rabi', 'zaid']
    },
    irrigation: String,
    previousInfestation: Boolean
  },
  riskAssessment: {
    overallRisk: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true
    },
    yieldImpact: {
      type: String,
      required: true
    },
    spreadRisk: {
      type: String,
      enum: ['low', 'medium', 'high'],
      required: true
    },
    urgency: {
      type: String,
      enum: ['routine', 'soon', 'urgent', 'critical'],
      required: true
    }
  },
  location: {
    state: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'State'
    },
    district: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'District'
    },
    ward: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ward'
    }
  },
  detectionDate: {
    type: Date,
    default: Date.now,
    index: true
  },
  followUpRequired: {
    type: Boolean,
    default: false
  },
  followUpDate: Date,
  notes: String
}, {
  timestamps: true
});

// Index for user-specific queries
pestDetectionSchema.index({ user: 1, detectionDate: -1 });

export default mongoose.model('PestDetection', pestDetectionSchema);
