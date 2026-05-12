import express from 'express';
import {
  getStates,
  getDistrictsByState,
  getWardsByDistrict,
  getLocationByCoordinates,
  searchLocations,
  getLocationStats
} from '../controllers/locationController.js';

const router = express.Router();

// @desc    Get all states
// @route   GET /api/locations/states
// @access  Public
router.get('/states', getStates);

// @desc    Get districts by state
// @route   GET /api/locations/districts/:stateId
// @access  Public
router.get('/districts/:stateId', getDistrictsByState);

// @desc    Get wards by district
// @route   GET /api/locations/wards/:districtId
// @access  Public
router.get('/wards/:districtId', getWardsByDistrict);

// @desc    Get location by coordinates
// @route   GET /api/locations/coordinates
// @access  Public
router.get('/coordinates', getLocationByCoordinates);

// @desc    Search locations
// @route   GET /api/locations/search
// @access  Public
router.get('/search', searchLocations);

// @desc    Get location statistics
// @route   GET /api/locations/stats
// @access  Public
router.get('/stats', getLocationStats);

export default router;
