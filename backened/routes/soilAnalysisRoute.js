import express from 'express'

const router = express.Router()

import SoilAnalysisService from '../services/soilAnalysisService.js'

const analyzeSoil = async (req, res) => {
  try {
    const { soilData, imageFile, location } = req.body

    const soilService = new SoilAnalysisService()
    
    // Perform real soil analysis
    const analysis = await soilService.analyzeSoil(soilData, location)

    res.status(200).json({
      success: true,
      data: analysis,
      message: 'Soil analysis completed successfully'
    })

  } catch (error) {
    console.error('Soil analysis error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to analyze soil data',
      error: error.message
    })
  }
}

const getSoilTypes = async (req, res) => {
  try {
    const soilTypes = [
      {
        name: 'Clay Loam',
        description: 'Good water retention, slow drainage',
        npk: [55, 25, 20],
        micronutrients: [18, 9, 2.5, 1.1],
        recommendations: 'Add organic matter; deep-till to improve aeration'
      },
      {
        name: 'Sandy Soil',
        description: 'Fast drainage, low nutrient retention',
        npk: [20, 15, 10],
        micronutrients: [4, 3, 1, 0.5],
        recommendations: 'Incorporate compost; use mulch to conserve moisture'
      },
      {
        name: 'Peat Soil',
        description: 'High organic matter, acidic',
        npk: [40, 20, 12],
        micronutrients: [14, 7, 2, 1],
        recommendations: 'Raise pH with lime; balance with compost'
      },
      {
        name: 'Silt Soil',
        description: 'Fertile and retains moisture',
        npk: [35, 28, 20],
        micronutrients: [10, 6, 2.3, 1.2],
        recommendations: 'Maintain drainage; add gypsum if needed'
      }
    ]

    res.status(200).json({
      success: true,
      data: soilTypes,
      message: 'Soil types retrieved successfully'
    })

  } catch (error) {
    console.error('Get soil types error:', error)
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    })
  }
}

// POST /api/soil-analysis/analyze
router.post('/analyze', analyzeSoil)

// GET /api/soil-analysis/types
router.get('/types', getSoilTypes)

export default router
