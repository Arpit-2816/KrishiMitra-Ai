import mongoose from 'mongoose';

const soilAnalysisSchema = new mongoose.Schema({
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
  sampleInfo: {
    sampleId: {
      type: String,
      unique: true,
      required: true,
      index: true
    },
    depth: {
      type: Number,
      required: true
    },
    collectionDate: {
      type: Date,
      required: true
    },
    gpsCoordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  physicalProperties: {
    soilType: {
      type: String,
      enum: ['sandy', 'clay', 'loam', 'silt', 'peat', 'chalk'],
      required: true
    },
    texture: String,
    structure: String,
    color: String,
    drainage: {
      type: String,
      enum: ['poor', 'moderate', 'good', 'excellent']
    },
    waterRetention: {
      type: String,
      enum: ['low', 'medium', 'high']
    }
  },
  chemicalProperties: {
    ph: {
      type: Number,
      required: true,
      min: 0,
      max: 14
    },
    ec: Number, // Electrical conductivity
    organicMatter: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    nitrogen: {
      type: Number,
      required: true
    },
    phosphorus: {
      type: Number,
      required: true
    },
    potassium: {
      type: Number,
      required: true
    },
    calcium: Number,
    magnesium: Number,
    sulfur: Number,
    iron: Number,
    manganese: Number,
    zinc: Number,
    copper: Number,
    boron: Number
  },
  recommendations: {
    overall: {
      soilHealth: {
        type: String,
        enum: ['poor', 'fair', 'good', 'excellent'],
        required: true
      },
      suitableCrops: [String],
      limitations: [String]
    },
    fertilizers: [{
      nutrient: {
        type: String,
        enum: ['nitrogen', 'phosphorus', 'potassium', 'calcium', 'magnesium', 'sulfur', 'micronutrients']
      },
      recommendation: String,
      quantity: String,
      application: String,
      timing: String
    }],
    amendments: [{
      type: {
        type: String,
        enum: ['lime', 'gypsum', 'organic', 'biofertilizer', 'other']
      },
      name: String,
      quantity: String,
      purpose: String,
      application: String
    }],
    irrigation: {
      schedule: String,
      frequency: String,
      amount: String,
      precautions: [String]
    },
    cropRotation: [String],
    soilManagement: [String]
  },
  analysisDate: {
    type: Date,
    default: Date.now,
    index: true
  },
  validUntil: {
    type: Date,
    default: function() {
      return new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // Valid for 1 year
    }
  },
  laboratory: {
    name: String,
    accreditation: String,
    analyst: String
  },
  status: {
    type: String,
    enum: ['pending', 'analyzing', 'completed', 'rejected'],
    default: 'completed'
  }
}, {
  timestamps: true
});

// Index for user-specific queries
soilAnalysisSchema.index({ user: 1, analysisDate: -1 });

export default mongoose.model('SoilAnalysis', soilAnalysisSchema);
