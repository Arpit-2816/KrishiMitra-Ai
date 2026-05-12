import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  phone_no: {
    type: String,
    required: true,
    unique: true,
    match: /^[6-9]\d{9}$/,
    index: true
  },
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  profile: {
    location: {
      type: String,
      default: ''
    },
    farmSize: {
      type: String,
      default: ''
    },
    crops: {
      type: String,
      default: ''
    },
    bio: {
      type: String,
      maxlength: 500,
      default: ''
    },
    photo: {
      type: String,
      default: ''
    },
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
  farmHistory: [{
    year: {
      type: Number,
      required: true
    },
    crop: {
      type: String,
      required: true
    },
    yield: {
      type: String,
      required: true
    },
    area: {
      type: Number,
      required: true
    }
  }],
  role: {
    type: String,
    enum: ['farmer', 'admin', 'expert'],
    default: 'farmer'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

export default mongoose.model('User', userSchema);
