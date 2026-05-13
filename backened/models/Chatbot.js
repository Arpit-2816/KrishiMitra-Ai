import mongoose from 'mongoose';

const chatSessionSchema = new mongoose.Schema({
  sessionId: {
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
  language: {
    type: String,
    enum: ['en', 'hi', 'bn', 'te', 'mr', 'ta', 'gu', 'kn', 'ml', 'pa', 'or', 'as'],
    default: 'en'
  },
  context: {
    location: {
      state: {
        type: String,
        default: ''
      },
      district: {
        type: String,
        default: ''
      },
      ward: {
        type: String,
        default: ''
      }
    },
    crop: String,
    season: String,
    farmSize: String,
    soilType: String,
    previousTopics: [String]
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'ended'],
    default: 'active'
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  lastActivity: {
    type: Date,
    default: Date.now
  },
  endedAt: Date
}, {
  timestamps: true
});

const chatMessageSchema = new mongoose.Schema({
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatSession',
    required: true,
    index: true
  },
  message: {
    type: String,
    required: true
  },
  sender: {
    type: String,
    enum: ['user', 'bot'],
    required: true
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'document', 'location'],
    default: 'text'
  },
  metadata: {
    intent: String,
    entities: Map,
    confidence: Number,
    processingTime: Number,
    apiUsed: String
  },
  attachments: [{
    type: {
      type: String,
      enum: ['image', 'document', 'audio']
    },
    filename: String,
    originalName: String,
    path: String,
    url: String,
    size: Number
  }],
  feedback: {
    helpful: {
      type: Boolean
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    reported: {
      type: Boolean,
      default: false
    },
    reason: String
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

const chatbotKnowledgeSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['crops', 'pests', 'diseases', 'fertilizers', 'irrigation', 'soil', 'weather', 'market', 'subsidies', 'general'],
    required: true
  },
  subcategory: String,
  question: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    required: true
  },
  keywords: [String],
  language: {
    type: String,
    enum: ['en', 'hi', 'bn', 'te', 'mr', 'ta', 'gu', 'kn', 'ml', 'pa', 'or', 'as'],
    required: true
  },
  region: {
    type: String,
    enum: ['national', 'north', 'south', 'east', 'west', 'central'],
    default: 'national'
  },
  states: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'State'
  }],
  crops: [String],
  season: {
    type: String,
    enum: ['kharif', 'rabi', 'zaid', 'all']
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.8
  },
  priority: {
    type: Number,
    min: 1,
    max: 10,
    default: 5
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  source: {
    type: String,
    enum: ['manual', 'ai-generated', 'official', 'expert'],
    default: 'manual'
  },
  references: [{
    title: String,
    url: String,
    type: String
  }],
  relatedQuestions: [{
    question: String,
    answer: String
  }]
}, {
  timestamps: true
});

const ChatSession = mongoose.model('ChatSession', chatSessionSchema);
const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);
const ChatbotKnowledge = mongoose.model('ChatbotKnowledge', chatbotKnowledgeSchema);

export {
  ChatSession,
  ChatMessage,
  ChatbotKnowledge
};
