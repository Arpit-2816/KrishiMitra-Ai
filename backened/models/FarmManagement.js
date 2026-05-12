import mongoose from 'mongoose';

const farmTaskSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['planting', 'watering', 'fertilizing', 'pest-control', 'harvesting', 'maintenance', 'other'],
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  dueDate: {
    type: Date,
    required: true,
    index: true
  },
  assignedTo: String,
  estimatedDuration: String,
  actualDuration: String,
  location: {
    field: String,
    area: Number
  },
  resources: [{
    name: String,
    quantity: String,
    unit: String
  }],
  notes: String,
  completedDate: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const farmInventorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['seeds', 'fertilizers', 'pesticides', 'tools', 'machinery', 'irrigation', 'other'],
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  unit: {
    type: String,
    required: true
  },
  location: String,
  purchaseDate: Date,
  expiryDate: Date,
  supplier: String,
  cost: Number,
  batchNumber: String,
  specifications: String,
  status: {
    type: String,
    enum: ['in-stock', 'low-stock', 'out-of-stock', 'expired'],
    default: 'in-stock'
  },
  minimumLevel: {
    type: Number,
    default: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

const farmRecordSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  date: {
    type: Date,
    required: true,
    index: true
  },
  activity: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['planting', 'watering', 'fertilizing', 'pest-control', 'harvesting', 'maintenance', 'observation', 'other'],
    required: true
  },
  crop: String,
  area: Number,
  details: String,
  weather: {
    temperature: Number,
    humidity: Number,
    rainfall: Number,
    condition: String
  },
  outcomes: {
    success: Boolean,
    yield: Number,
    quality: String,
    issues: [String]
  },
  resources: [{
    name: String,
    quantity: String,
    unit: String
  }],
  photos: [{
    filename: String,
    url: String,
    caption: String
  }],
  nextActions: [String],
  notes: String
});

const FarmManagement = mongoose.model('FarmManagement');

// Create separate models for better organization
const FarmTask = mongoose.model('FarmTask', farmTaskSchema);
const FarmInventory = mongoose.model('FarmInventory', farmInventorySchema);
const FarmRecord = mongoose.model('FarmRecord', farmRecordSchema);

export {
  FarmTask,
  FarmInventory,
  FarmRecord
};
