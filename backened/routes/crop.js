import express from 'express';
import { body } from 'express-validator';
import {
  predictCropYield,
  getPredictionHistory,
  getCropRecommendations,
  getPredictionDetails
} from '../controllers/cropPredictionController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// Validation rules
const cropPredictionValidation = [
  body('state').notEmpty().withMessage('State is required'),
  body('district').notEmpty().withMessage('District is required'),
  body('ward').notEmpty().withMessage('Ward is required'),
  body('farmArea').isNumeric().withMessage('Farm area must be a number'),
  body('pastCrop').notEmpty().withMessage('Past crop is required'),
  body('pastYield').isNumeric().withMessage('Past yield must be a number')
];

// All crop routes require authentication
router.use(authenticate);

// @desc    Predict crop yield
// @route   POST /api/crop/predict
// @access  Private
router.post('/predict', cropPredictionValidation, predictCropYield);

// @desc    Get prediction history for user
// @route   GET /api/crop/history
// @access  Private
router.get('/history', getPredictionHistory);

// @desc    Get crop recommendations
// @route   GET /api/crop/recommendations
// @access  Private
router.get('/recommendations', getCropRecommendations);

// @desc    Get prediction details
// @route   GET /api/crop/prediction/:id
// @access  Private
router.get('/prediction/:id', getPredictionDetails);

export default router;
