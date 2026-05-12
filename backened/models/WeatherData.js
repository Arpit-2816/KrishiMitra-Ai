import mongoose from 'mongoose';

const weatherDataSchema = new mongoose.Schema({
  location: {
    name: {
      type: String,
      required: true,
      index: true
    },

    coordinates: {
      latitude: {
        type: Number,
        required: true
      },

      longitude: {
        type: Number,
        required: true
      }
    },

    state: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'State',
      required: true
    },

    district: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'District',
      required: true
    }
  },

  current: {
    temperature: {
      type: Number,
      required: true
    },

    feelsLike: {
      type: Number,
      required: true
    },

    humidity: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    pressure: Number,

    windSpeed: {
      type: Number,
      required: true
    },

    windDirection: Number,
    visibility: Number,
    uvIndex: Number,

    condition: {
      type: String,
      required: true
    },

    description: String,
    icon: String
  },

  forecast: [
    {
      date: {
        type: Date,
        required: true
      },

      temperature: {
        min: {
          type: Number,
          required: true
        },

        max: {
          type: Number,
          required: true
        }
      },

      humidity: Number,
      windSpeed: Number,

      rainfall: {
        probability: Number,
        amount: Number
      },

      condition: {
        type: String,
        required: true
      },

      description: String,
      icon: String
    }
  ],

  alerts: [
    {
      type: {
        type: String,
        enum: ['heat', 'cold', 'rain', 'storm', 'flood', 'drought'],
        required: true
      },

      severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'extreme'],
        required: true
      },

      title: {
        type: String,
        required: true
      },

      description: {
        type: String,
        required: true
      },

      startTime: Date,
      endTime: Date
    }
  ],

  agriculturalInsights: {
    suitableFor: [String],
    warnings: [String],
    recommendations: [String],
    irrigationAdvice: String,
    pestRisk: String,
    diseaseRisk: String
  },

  dataTimestamp: {
    type: Date,
    default: Date.now,
    index: true
  },

  expiresAt: {
    type: Date,
    default: Date.now,
    expires: 3600
  }

}, {
  timestamps: true
});

// Compound index
weatherDataSchema.index({
  'location.name': 1,
  dataTimestamp: -1
});

const WeatherData = mongoose.model(
  'WeatherData',
  weatherDataSchema
);

export default WeatherData;