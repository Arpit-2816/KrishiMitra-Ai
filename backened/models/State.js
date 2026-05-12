import mongoose from 'mongoose';

const stateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    index: true
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    index: true
  },
  capital: {
    type: String,
    required: true
  },
  population: {
    type: Number,
    required: true
  },
  area: {
    type: Number,
    required: true
  },
  languages: [{
    type: String
  }],
  districts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'District'
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model('State', stateSchema);
