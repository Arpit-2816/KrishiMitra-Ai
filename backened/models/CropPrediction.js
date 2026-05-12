import mongoose from 'mongoose';

const cropPredictionSchema = new mongoose.Schema({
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

  farmData: {
    area: {
      type: Number,
      required: true
    },

    soilType: {
      type: String,
      required: true
    },

    pastCrop: {
      type: String,
      required: true
    },

    pastYield: {
      type: Number,
      required: true
    }
  },

  environmentalData: {
    temperature: {
      current: Number,
      average: Number
    },

    rainfall: {
      current: Number,
      annual: Number
    },

    humidity: Number,
    soilPh: Number,
    nitrogen: Number,
    phosphorus: Number,
    potassium: Number
  },

  predictions: [
    {
      crop: {
        type: String,
        required: true
      },

      yield: {
        type: Number,
        required: true
      },

      confidence: {
        type: Number,
        required: true,
        min: 0,
        max: 100
      },

      riskFactors: [String],

      recommendations: [String],

      profitability: {
        estimatedIncome: Number,
        investment: Number,
        roi: Number
      }
    }
  ],

  recommendations: {
    crops: [String],

    fertilizers: [
      {
        name: String,
        quantity: String,
        timing: String
      }
    ],

    irrigation: [
      {
        schedule: String,
        amount: String,
        timing: String
      }
    ],

    pestControl: [
      {
        pest: String,
        treatment: String,
        prevention: String
      }
    ]
  },

  season: {
    type: String,
    enum: ['kharif', 'rabi', 'zaid'],
    required: true
  },

  predictionDate: {
    type: Date,
    default: Date.now
  },

  isValid: {
    type: Boolean,
    default: true
  }

}, {
  timestamps: true
});

// Index for user-specific queries
cropPredictionSchema.index({
  user: 1,
  predictionDate: -1
});

const CropPrediction = mongoose.model(
  'CropPrediction',
  cropPredictionSchema
);

export default CropPrediction;