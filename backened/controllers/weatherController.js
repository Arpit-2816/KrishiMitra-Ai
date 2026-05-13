import WeatherService from '../services/weatherService.js';
import WeatherData from '../models/WeatherData.js';
import { validationResult } from 'express-validator';

// @desc    Get weather forecast
// @route   GET /api/weather/forecast
// @access  Public
const getWeatherForecast = async (req, res) => {
  try {
    const { location, cropType, farmOperation, days = 7 } = req.query;

    if (!location) {
      return res.status(400).json({
        success: false,
        message: 'Location is required'
      });
    }

    // FIXED
    const weatherService = WeatherService;

    // Check if we have cached data
    const cachedData = await WeatherData.findOne({
      'location.name': location,
      expiresAt: { $gt: new Date() }
    });

    if (cachedData) {
      return res.status(200).json({
        success: true,
        data: cachedData,
        message: 'Weather data retrieved from cache'
      });
    }

    // Get real weather data
    const [currentWeather, forecast] = await Promise.all([
      weatherService.getCurrentWeather(location),
      weatherService.getForecast(location, parseInt(days))
    ]);

    // Generate alerts and recommendations based on real data
    const alerts = weatherService.generateWeatherAlerts(
      currentWeather,
      cropType,
      farmOperation
    );

    const recommendations = weatherService.generateFarmingRecommendations(
      currentWeather,
      cropType,
      farmOperation
    );

    // Save to cache
    const weatherCache = new WeatherData({
      location: {
        name: location,
        coordinates: currentWeather.coordinates || {
          latitude: 0,
          longitude: 0
        }
      },
      current: currentWeather.current,
      forecast: forecast.forecast,
      alerts,
      agriculturalInsights: {
        suitableFor: recommendations.suitableCrops || [],
        warnings: recommendations.warnings || [],
        recommendations: recommendations.general || [],
        irrigationAdvice: recommendations.irrigation || '',
        pestRisk: recommendations.pestRisk || '',
        diseaseRisk: recommendations.diseaseRisk || ''
      }
    });

    await weatherCache.save();

    res.status(200).json({
      success: true,
      data: weatherCache,
      message: 'Weather forecast retrieved successfully'
    });

  } catch (error) {
    console.error('Weather forecast error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather data',
      error:
        process.env.NODE_ENV === 'development'
          ? error.message
          : undefined
    });
  }
};

// @desc    Get current weather
// @route   GET /api/weather/current
// @access  Public
const getCurrentWeather = async (req, res) => {
  try {
    const { location } = req.query;

    if (!location) {
      return res.status(400).json({
        success: false,
        message: 'Location is required'
      });
    }

    // FIXED
    const weatherService = WeatherService;

    const currentWeather = await weatherService.getCurrentWeather(location);

    res.status(200).json({
      success: true,
      data: currentWeather,
      message: 'Current weather retrieved successfully'
    });

  } catch (error) {
    console.error('Current weather error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch current weather',
      error:
        process.env.NODE_ENV === 'development'
          ? error.message
          : undefined
    });
  }
};

// @desc    Get weather alerts
// @route   GET /api/weather/alerts
// @access  Public
const getWeatherAlerts = async (req, res) => {
  try {
    const { location, cropType, farmOperation } = req.query;

    if (!location) {
      return res.status(400).json({
        success: false,
        message: 'Location is required'
      });
    }

    // FIXED
    const weatherService = WeatherService;

    const currentWeather = await weatherService.getCurrentWeather(location);

    const alerts = weatherService.generateWeatherAlerts(
      currentWeather,
      cropType,
      farmOperation
    );

    res.status(200).json({
      success: true,
      data: alerts,
      message: 'Weather alerts retrieved successfully'
    });

  } catch (error) {
    console.error('Weather alerts error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather alerts',
      error:
        process.env.NODE_ENV === 'development'
          ? error.message
          : undefined
    });
  }
};

export {
  getWeatherForecast,
  getCurrentWeather,
  getWeatherAlerts
};