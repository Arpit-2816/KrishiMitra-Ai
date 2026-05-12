import CropPrediction from '../models/CropPrediction.js';
import CropPredictionService from '../services/cropPredictionService.js';
import { validationResult } from 'express-validator';


// @desc    Predict crop yield
// @route   POST /api/crop/predict
// @access  Private
const predictCropYield = async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      state,
      district,
      ward,
      farmArea,
      soilType,
      pastCrop,
      pastYield,
      season = 'kharif'
    } = req.body;

    if (!state || !district || !ward || !farmArea || !pastCrop || !pastYield) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided'
      });
    }

    const cropService = new CropPredictionService();
    
    // Get real data for prediction
    const prediction = await cropService.predictCropYield({
      user: req.user.id,
      location: {
        state,
        district,
        ward
      },
      farmData: {
        area: farmArea,
        soilType,
        pastCrop,
        pastYield
      },
      season
    });

    // Save prediction to database
    const savedPrediction = new CropPrediction({
      user: req.user.id,
      location: {
        state,
        district,
        ward
      },
      farmData: {
        area: farmArea,
        soilType,
        pastCrop,
        pastYield
      },
      environmentalData: prediction.environmentalData,
      predictions: prediction.predictions,
      recommendations: prediction.recommendations,
      season
    });

    await savedPrediction.save();

    res.status(200).json({
      success: true,
      data: {
        prediction: savedPrediction,
        analysis: prediction
      },
      message: 'Crop yield prediction generated successfully'
    });

  } catch (error) {
    console.error('Crop prediction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate crop prediction',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get prediction history for user
// @route   GET /api/crop/history
// @access  Private
const getPredictionHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, season, crop } = req.query;
    
    // Build query
    let query = { user: req.user.id, isValid: true };
    
    if (season) query.season = season;
    if (crop) query['predictions.crop'] = crop;
    
    // Execute query with pagination
    const skip = (page - 1) * limit;
    const predictions = await CropPrediction.find(query)
      .populate('location.state', 'name code')
      .populate('location.district', 'name code')
      .populate('location.ward', 'name code')
      .sort({ predictionDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await CropPrediction.countDocuments(query);
    
    res.status(200).json({
      success: true,
      data: {
        predictions,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get prediction history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch prediction history',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get crop recommendations
// @route   GET /api/crop/recommendations
// @access  Private
const getCropRecommendations = async (req, res) => {
  try {
    const { state, district, season, soilType } = req.query;
    
    const cropService = new CropPredictionService();
    const recommendations = await cropService.getCropRecommendations({
      state,
      district,
      season,
      soilType
    });
    
    res.status(200).json({
      success: true,
      data: recommendations
    });
  } catch (error) {
    console.error('Get crop recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch crop recommendations',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get prediction details
// @route   GET /api/crop/prediction/:id
// @access  Private
const getPredictionDetails = async (req, res) => {
  try {
    const { id } = req.params;
    
    const prediction = await CropPrediction.findOne({
      _id: id,
      user: req.user.id
    }).populate('location.state', 'name code')
     .populate('location.district', 'name code')
     .populate('location.ward', 'name code');
    
    if (!prediction) {
      return res.status(404).json({
        success: false,
        message: 'Prediction not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: prediction
    });
  } catch (error) {
    console.error('Get prediction details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch prediction details',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
export {
  predictCropYield,
  getPredictionHistory,
  getCropRecommendations,
  getPredictionDetails
};
