import mongoose from 'mongoose';

const wardSchema = new mongoose.Schema({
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
  type: {
    type: String,
    enum: ['village', 'ward', 'block', 'taluka', 'municipality'],
    required: true
  },
  district: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'District',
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
  pinCode: {
    type: String,
    match: /^\d{6}$/
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
wardSchema.index({ district: 1, name: 1 });

export default mongoose.model('Ward', wardSchema);
