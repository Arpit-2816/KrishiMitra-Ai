import mongoose from 'mongoose';
import State from '../models/State.js';
import District from '../models/District.js';
import Ward from '../models/Ward.js';

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const findStateByIdentifier = async (identifier) => {
  if (!identifier) return null;
  if (isValidObjectId(identifier)) {
    const state = await State.findById(identifier);
    if (state) return state;
  }

  return await State.findOne({
    $or: [
      { name: identifier },
      { code: identifier.toUpperCase() }
    ]
  });
};

const findDistrictByIdentifier = async (identifier) => {
  if (!identifier) return null;
  if (isValidObjectId(identifier)) {
    const district = await District.findById(identifier);
    if (district) return district;
  }

  return await District.findOne({
    $or: [
      { name: identifier },
      { code: identifier.toUpperCase() }
    ]
  });
};

// @desc    Get all states
// @route   GET /api/locations/states
// @access  Public
const getStates = async (req, res) => {
  try {
    const { search, page = 1, limit = 50 } = req.query;
    
    // Build query
    let query = { isActive: true };
    
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    
    // Execute query with pagination
    const skip = (page - 1) * limit;
    const states = await State.find(query)
      .select('name code capital population area languages')
      .sort({ name: 1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await State.countDocuments(query);
    
    res.status(200).json({
      success: true,
      data: {
        states,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get states error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching states',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get districts by state
// @route   GET /api/locations/districts/:stateId
// @access  Public
const getDistrictsByState = async (req, res) => {
  try {
        const { stateId } = req.params;
    const { search, page = 1, limit = 50 } = req.query;
    
    // Validate state exists by id, name, or code
    const state = await findStateByIdentifier(stateId);
    if (!state) {
      return res.status(404).json({
        success: false,
        message: 'State not found'
      });
    }
    
    // Build query
    let query = { 
      state: state._id,
      isActive: true 
    };
    
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    
    // Execute query with pagination
    const skip = (page - 1) * limit;
    const districts = await District.find(query)
      .select('name code population area headquarters coordinates')
      .sort({ name: 1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await District.countDocuments(query);
    
    res.status(200).json({
      success: true,
      data: {
        state: {
          id: state._id,
          name: state.name,
          code: state.code
        },
        districts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get districts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching districts',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get wards by district
// @route   GET /api/locations/wards/:districtId
// @access  Public
const getWardsByDistrict = async (req, res) => {
  try {
    const { districtId } = req.params;
    const { search, type, page = 1, limit = 50 } = req.query;
    
    // Validate district exists by id, name, or code
    const district = await findDistrictByIdentifier(districtId);
    if (!district) {
      return res.status(404).json({
        success: false,
        message: 'District not found'
      });
    }

    await district.populate('state', 'name code');
    
    // Build query
    let query = { 
      district: district._id,
      isActive: true 
    };
    
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    
    if (type) {
      query.type = type;
    }
    
    // Execute query with pagination
    const skip = (page - 1) * limit;
    const wards = await Ward.find(query)
      .select('name code type population area coordinates pinCode')
      .sort({ name: 1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Ward.countDocuments(query);
    
    res.status(200).json({
      success: true,
      data: {
        district: {
          id: district._id,
          name: district.name,
          code: district.code,
          state: district.state
        },
        wards,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get wards error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching wards',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get location by coordinates
// @route   GET /api/locations/coordinates
// @access  Public
const getLocationByCoordinates = async (req, res) => {
  try {
    const { latitude, longitude } = req.query;
    
    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }
    
    // Find nearest district (simplified approach)
    const districts = await District.find({
      isActive: true
    }).select('name code state coordinates');
    
    // Calculate distance and find nearest (using simple distance calculation)
    let nearestDistrict = null;
    let minDistance = Infinity;
    
    districts.forEach(district => {
      const distance = Math.sqrt(
        Math.pow(district.coordinates.latitude - parseFloat(latitude), 2) +
        Math.pow(district.coordinates.longitude - parseFloat(longitude), 2)
      );
      
      if (distance < minDistance) {
        minDistance = distance;
        nearestDistrict = district;
      }
    });
    
    if (!nearestDistrict) {
      return res.status(404).json({
        success: false,
        message: 'No location found near the coordinates'
      });
    }
    
    // Get state and wards
    const state = await State.findById(nearestDistrict.state);
    const wards = await Ward.find({
      district: nearestDistrict._id,
      isActive: true
    }).select('name code type coordinates').limit(10);
    
    res.status(200).json({
      success: true,
      data: {
        state,
        district: nearestDistrict,
        nearbyWards: wards,
        distance: minDistance
      }
    });
  } catch (error) {
    console.error('Get location by coordinates error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching location',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Search locations
// @route   GET /api/locations/search
// @access  Public
const searchLocations = async (req, res) => {
  try {
    const { q, type = 'all', page = 1, limit = 20 } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }
    
    const searchRegex = { $regex: q, $options: 'i' };
    const skip = (page - 1) * limit;
    const results = {};
    
    // Search states
    if (type === 'all' || type === 'states') {
      const states = await State.find({
        name: searchRegex,
        isActive: true
      }).select('name code capital').limit(5);
      results.states = states;
    }
    
    // Search districts
    if (type === 'all' || type === 'districts') {
      const districts = await District.find({
        name: searchRegex,
        isActive: true
      }).populate('state', 'name code')
       .select('name code state')
       .limit(10);
      results.districts = districts;
    }
    
    // Search wards
    if (type === 'all' || type === 'wards') {
      const wards = await Ward.find({
        name: searchRegex,
        isActive: true
      }).populate({
        path: 'district',
        select: 'name code',
        populate: {
          path: 'state',
          select: 'name code'
        }
      }).select('name code type district').limit(15);
      results.wards = wards;
    }
    
    res.status(200).json({
      success: true,
      data: {
        results,
        query: q,
        type
      }
    });
  } catch (error) {
    console.error('Search locations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error searching locations',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get location statistics
// @route   GET /api/locations/stats
// @access  Public
const getLocationStats = async (req, res) => {
  try {
    const stats = await Promise.all([
      State.countDocuments({ isActive: true }),
      District.countDocuments({ isActive: true }),
      Ward.countDocuments({ isActive: true }),
      Ward.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$type', count: { $sum: 1 } } }
      ])
    ]);
    
    const [statesCount, districtsCount, wardsCount, wardTypes] = stats;
    
    res.status(200).json({
      success: true,
      data: {
        totalStates: statesCount,
        totalDistricts: districtsCount,
        totalWards: wardsCount,
        wardTypes: wardTypes.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      }
    });
  } catch (error) {
    console.error('Get location stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching location statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export {
  getStates,
  getDistrictsByState,
  getWardsByDistrict,
  getLocationByCoordinates,
  searchLocations,
  getLocationStats
};
