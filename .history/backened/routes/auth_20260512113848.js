import express from 'express';
import { body } from 'express-validator';
import {
  register,
  login,
  getMe,
  updateProfile,
  logout,
  changePassword
} from '../controllers/authController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// Validation rules
const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('phone_no')
  .trim()
  .matches(/^(\+91)?[6-9]\d{9}$/)
  .withMessage('Valid Indian phone number is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('state').notEmpty().withMessage('State is required'),
  body('district').notEmpty().withMessage('District is required'),
  body('ward').notEmpty().withMessage('Ward is required')
];

const loginValidation = [

  body('phone_no')
    .trim()
    .matches(/^(\+91)?[6-9]\d{9}$/)
    .withMessage('Valid Indian phone number is required'),

  body('password')
    .notEmpty()
    .withMessage('Password is required')

];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long')
];

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', registerValidation, register);

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post('/login', loginValidation, login);

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
router.get('/me', authenticate, getMe);

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
router.put('/profile', authenticate, updateProfile);

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
router.post('/logout', authenticate, logout);

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
router.put('/change-password', authenticate, changePasswordValidation, changePassword);

export default router;
