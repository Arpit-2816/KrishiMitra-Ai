import mongoose from 'mongoose';

const districtSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  code: {
    type: String,
    required: true,
    uppercase: true,
    index: true
  },
  state: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'State',
    required: true,
    index: true
  },
  population: {
    type: Number,
    required: true
  },
  area: {
    type: Number,
    required: true
  },
  headquarters: {
    type: String,
    required: true
  },
  wards: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ward'
  }],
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
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
districtSchema.index({ state: 1, name: 1 });

export default mongoose.model('District', districtSchema);
