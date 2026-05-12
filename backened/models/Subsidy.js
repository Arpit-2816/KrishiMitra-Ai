import mongoose from 'mongoose';

const subsidySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  schemeCode: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  category: {
    type: String,
    enum: ['seeds', 'fertilizers', 'equipment', 'irrigation', 'insurance', 'organic', 'infrastructure', 'other'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  eligibility: {
    type: String,
    required: true
  },
  benefits: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  amountType: {
    type: String,
    enum: ['fixed', 'percentage', 'per-hectare', 'per-unit'],
    required: true
  },
  coverage: {
    states: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'State'
    }],
    national: {
      type: Boolean,
      default: false
    },
    specificAreas: [String]
  },
  timeline: {
    startDate: {
      type: Date,
      required: true
    },
    deadline: {
      type: Date,
      required: true
    },
    duration: String
  },
  application: {
    process: {
      type: String,
      required: true
    },
    documents: [{
      name: String,
      required: Boolean,
      description: String
    }],
    onlinePortal: String,
    offlineOffices: [String],
    processingTime: String
  },
  contact: {
    department: String,
    phone: String,
    email: String,
    website: String,
    address: String
  },
  additionalInfo: {
    objectives: [String],
    features: [String],
    faqs: [{
      question: String,
      answer: String
    }],
    successStories: [String],
    relatedSchemes: [{
      name: String,
      schemeCode: String
    }]
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'closed', 'upcoming'],
    default: 'active'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  featured: {
    type: Boolean,
    default: false
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

const subsidyApplicationSchema = new mongoose.Schema({
  applicationNumber: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  subsidy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subsidy',
    required: true
  },
  personalInfo: {
    name: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    email: String,
    aadhaar: String,
    pan: String
  },
  farmInfo: {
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
    },
    area: {
      type: Number,
      required: true
    },
    landRecords: String,
    ownershipType: {
      type: String,
      enum: ['owned', 'leased', 'shared'],
      required: true
    }
  },
  documents: [{
    name: String,
    filename: String,
    originalName: String,
    path: String,
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['draft', 'submitted', 'under-review', 'approved', 'rejected', 'disbursed', 'closed'],
    default: 'draft'
  },
  reviewDetails: {
    reviewedBy: String,
    reviewedAt: Date,
    remarks: String,
    approvedAmount: Number,
    disbursementDate: Date,
    referenceNumber: String
  },
  timeline: [{
    status: String,
    date: Date,
    remarks: String,
    updatedBy: String
  }],
  submittedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const Subsidy = mongoose.model('Subsidy', subsidySchema);
const SubsidyApplication = mongoose.model('SubsidyApplication', subsidyApplicationSchema);

export {
  Subsidy,
  SubsidyApplication
};
