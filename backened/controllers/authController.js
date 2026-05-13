import mongoose from 'mongoose';
import User from '../models/User.js';
import State from '../models/State.js';
import District from '../models/District.js';
import Ward from '../models/Ward.js';
import { generateToken } from '../middlewares/auth.js';
import { validationResult } from 'express-validator';

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const findLocationDoc = async (identifier, Model) => {
  if (!identifier) return null;
  if (isValidObjectId(identifier)) {
    const doc = await Model.findById(identifier);
    if (doc) return doc;
  }

  return await Model.findOne({
    $or: [
      { name: identifier },
      { code: identifier.toUpperCase() }
    ]
  });
};

const resolveLocationName = async (identifier, Model) => {
  const doc = await findLocationDoc(identifier, Model);
  return doc ? doc.name : null;
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    console.log('[Register] Request body:', req.body);

    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.error('[Register] Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, phone_no, password, state, district, ward } = req.body;

    console.log('[Register] Processing registration for:', { name, phone_no });

    const resolvedState = await resolveLocationName(state, State);
    const resolvedDistrict = await resolveLocationName(district, District);
    const resolvedWard = await resolveLocationName(ward, Ward);

    // Check if user already exists
    const existingUser = await User.findOne({ phone_no });
    if (existingUser) {
      console.warn('[Register] User already exists:', phone_no);
      return res.status(400).json({
        success: false,
        message: 'User with this phone number already exists'
      });
    }

    // Create new user
    const user = new User({
      name,
      phone_no,
      password,
      profile: {
        state: resolvedState || state,
        district: resolvedDistrict || district,
        ward: resolvedWard || ward
      }
    });

    console.log('[Register] Saving new user...');
    await user.save();

    console.log('[Register] User saved successfully:', { userId: user._id, phone_no: user.phone_no });

    // Generate token
    const token = generateToken(user._id);

    console.log('[Register] Token generated successfully');

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          phone_no: user.phone_no,
          role: user.role,
          profile: user.profile
        },
        token
      }
    });
  } catch (error) {
    console.error('[Register] Server error:', {
      message: error.message,
      stack: error.stack,
      body: req.body
    });
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    console.log('[Login] Request body:', req.body);

    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.error('[Login] Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { phone_no, password } = req.body;

    console.log('[Login] Processing login for:', phone_no);

    // Find user by phone number
    const user = await User.findOne({ phone_no }).select('+password');
    if (!user) {
      console.warn('[Login] User not found:', phone_no);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      console.warn('[Login] User account deactivated:', phone_no);
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      console.warn('[Login] Invalid password for:', phone_no);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    console.log('[Login] Authentication successful for:', phone_no);

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    console.log('[Login] Token generated successfully');

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          name: user.name,
          phone_no: user.phone_no,
          role: user.role,
          profile: user.profile,
          farmHistory: user.farmHistory
        },
        token
      }
    });
  } catch (error) {
    console.error('[Login] Server error:', {
      message: error.message,
      stack: error.stack,
      body: req.body
    });
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: {
        user
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      name,
      profile = {},
      farmHistory,
      state,
      district,
      ward,
      location,
      farmSize,
      crops,
      bio
    } = req.body;

    const {
      location: profileLocation,
      farmSize: profileFarmSize,
      crops: profileCrops,
      bio: profileBio,
      state: profileState,
      district: profileDistrict,
      ward: profileWard
    } = profile;

    // Build update object
    const updateFields = {};
    
    if (name) updateFields.name = name;
    if (profileLocation || location) updateFields['profile.location'] = profileLocation || location;
    if (profileFarmSize || farmSize) updateFields['profile.farmSize'] = profileFarmSize || farmSize;
    if (profileCrops || crops) updateFields['profile.crops'] = profileCrops || crops;
    if (profileBio || bio) updateFields['profile.bio'] = profileBio || bio;
    if (profileState || state) {
      const resolvedStateName = await resolveLocationName(profileState || state, State);
      updateFields['profile.state'] = resolvedStateName || profileState || state;
    }
    if (profileDistrict || district) {
      const resolvedDistrictName = await resolveLocationName(profileDistrict || district, District);
      updateFields['profile.district'] = resolvedDistrictName || profileDistrict || district;
    }
    if (profileWard || ward) {
      const resolvedWardName = await resolveLocationName(profileWard || ward, Ward);
      updateFields['profile.ward'] = resolvedWardName || profileWard || ward;
    }
    if (farmHistory) updateFields.farmHistory = farmHistory;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  try {
    // In a real-world scenario, you might want to:
    // 1. Add the token to a blacklist
    // 2. Remove the token from the database
    // 3. Or just rely on client-side token removal
    
    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during logout',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;

    // Get user with password
    const user = await User.findById(req.user.id).select('+password');
    
    // Check current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error changing password',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export {
  register,
  login,
  getMe,
  updateProfile,
  logout,
  changePassword
};
