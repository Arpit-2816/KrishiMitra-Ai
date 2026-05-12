import express from 'express';
import { query } from 'express-validator';
import {
  getWeatherForecast,
  getCurrentWeather,
  getWeatherAlerts
} from '../controllers/weatherController.js';

const router = express.Router();

// Validation rules
const locationValidation = [
  query('location').notEmpty().withMessage('Location is required')
];

// @desc    Get weather forecast
// @route   GET /api/weather/forecast
// @access  Public
router.get('/forecast', locationValidation, getWeatherForecast);

// @desc    Get current weather
// @route   GET /api/weather/current
// @access  Public
router.get('/current', locationValidation, getCurrentWeather);

// @desc    Get weather alerts
// @route   GET /api/weather/alerts
// @access  Public
router.get('/alerts', locationValidation, getWeatherAlerts);

export default router;
