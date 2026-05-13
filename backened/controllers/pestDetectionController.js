import mongoose from 'mongoose'
import PestDetection from '../models/PestDetection.js'
import PestDetectionService from '../services/pestDetectionService.js'

const detectionService = new PestDetectionService()

const buildDetectionRecord = ({ userId, cropType, affectedArea, symptoms, weather, infestation, imageUrl, analysis, state, district, ward }) => {
  const severity = analysis.severity || 'medium'
  const risk = severity === 'critical' ? 'critical' : severity === 'high' ? 'high' : 'medium'
  const urgency = severity === 'critical' || severity === 'high' ? 'urgent' : 'routine'

  return {
    user: userId,
    crop: cropType,
    imageData: {
      url: imageUrl,
      originalName: null,
      path: imageUrl,
      mimeType: 'image/jpeg'
    },
    detectedPests: [
      {
        name: analysis.diseaseName,
        scientificName: analysis.diseaseType,
        severity: severity,
        confidence: analysis.confidence,
        description: analysis.summary,
        symptoms: analysis.symptoms,
        affectedArea: affectedArea || 'leaf'
      }
    ],
    recommendations: {
      immediate: analysis.recommendations.immediate,
      shortTerm: analysis.recommendations.shortTerm,
      longTerm: analysis.recommendations.prevention,
      treatments: analysis.recommendations.immediate.map((item) => ({ name: item, dosage: '', application: '', timing: '', precautions: [] })),
      prevention: analysis.recommendations.prevention,
      monitoring: []
    },
    environmentalFactors: {
      weather,
      season: null,
      irrigation: null,
      previousInfestation: infestation === 'heavy' || infestation === 'moderate'
    },
    riskAssessment: {
      overallRisk: risk,
      yieldImpact: severity === 'critical' ? 'Very High' : severity === 'high' ? 'High' : 'Medium',
      spreadRisk: severity === 'critical' ? 'high' : severity === 'high' ? 'high' : 'medium',
      urgency
    },
    location: {
      state: state && mongoose.Types.ObjectId.isValid(state) ? state : undefined,
      district: district && mongoose.Types.ObjectId.isValid(district) ? district : undefined,
      ward: ward && mongoose.Types.ObjectId.isValid(ward) ? ward : undefined
    },
    detectionDate: new Date(),
    followUpRequired: analysis.followUp?.followUpRequired || false,
    followUpDate: analysis.followUp?.urgency === 'urgent' ? new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) : undefined,
    notes: analysis.summary
  }
}

const detectPest = async (req, res) => {
  try {
    const {
      cropType,
      affectedArea,
      symptoms,
      weather,
      infestation,
      state,
      district,
      ward
    } = req.body

    if (!cropType) {
      return res.status(400).json({
        success: false,
        message: 'Please provide the crop type for analysis.'
      })
    }

    const imageUrl = req.body.photo
    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a crop image for analysis.'
      })
    }

    const analysis = await detectionService.analyzeCropImage({
      imageUrl,
      cropType,
      symptoms,
      weather,
      infestation
    })

    let savedRecord = null
    if (req.user) {
      const recordData = buildDetectionRecord({
        userId: req.user.id,
        cropType,
        affectedArea,
        symptoms,
        weather,
        infestation,
        imageUrl,
        state,
        district,
        ward,
        analysis
      })

      savedRecord = await PestDetection.create(recordData)
    }

    return res.status(200).json({
      success: true,
      data: {
        analysis,
        historySaved: Boolean(savedRecord),
        recordId: savedRecord?._id,
        imageUrl
      },
      message: 'AI-based crop disease detection completed successfully.'
    })
  } catch (error) {
    console.error('Pest detection error:', error)
    return res.status(500).json({
      success: false,
      message: 'Internal server error while analyzing the crop image.',
      error: error.message
    })
  }
}

const getDetectionHistory = async (req, res) => {
  try {
    const requestedUserId = req.user?.id || req.params.userId
    const limit = parseInt(req.query.limit, 10) || 20

    if (!requestedUserId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required to fetch detection history.'
      })
    }

    if (!mongoose.Types.ObjectId.isValid(requestedUserId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID provided.'
      })
    }

    const history = await PestDetection.find({ user: requestedUserId })
      .sort({ detectionDate: -1 })
      .limit(limit)

    return res.status(200).json({
      success: true,
      data: history,
      message: 'Detection history retrieved successfully.'
    })
  } catch (error) {
    console.error('Get detection history error:', error)
    return res.status(500).json({
      success: false,
      message: 'Internal server error while fetching detection history.',
      error: error.message
    })
  }
}

const saveDetection = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required to save detection records.'
      })
    }

    const record = await PestDetection.create({
      user: req.user.id,
      ...req.body
    })

    return res.status(201).json({
      success: true,
      data: record,
      message: 'Detection saved successfully.'
    })
  } catch (error) {
    console.error('Save detection error:', error)
    return res.status(500).json({
      success: false,
      message: 'Internal server error while saving detection record.',
      error: error.message
    })
  }
}

const getPestDatabase = async (req, res) => {
  try {
    const { cropType } = req.query

    const pestDatabase = {
      rice: [
        {
          name: 'Brown Plant Hopper',
          sci: 'Nilaparvata lugens',
          symptoms: 'Yellowing of leaves, stunted growth, hopper insects visible',
          prevention: 'Use resistant varieties, maintain proper water management',
          treatment: 'Imidacloprid, Thiamethoxam'
        },
        {
          name: 'Blast Disease',
          sci: 'Magnaporthe oryzae',
          symptoms: 'Diamond-shaped lesions on leaves, neck rot',
          prevention: 'Use blast-resistant varieties, avoid excess nitrogen',
          treatment: 'Tricyclazole, Carbendazim'
        }
      ],
      wheat: [
        {
          name: 'Aphids',
          sci: 'Sitobion avenae',
          symptoms: 'Yellowing leaves, honeydew on plants, small insects',
          prevention: 'Monitor early, use natural predators',
          treatment: 'Imidacloprid, Neem oil'
        },
        {
          name: 'Rust',
          sci: 'Puccinia triticina',
          symptoms: 'Orange-brown pustules on leaves and stems',
          prevention: 'Use resistant varieties, proper spacing',
          treatment: 'Propiconazole, Tebuconazole'
        }
      ],
      tomato: [
        {
          name: 'Fruit Borer',
          sci: 'Helicoverpa armigera',
          symptoms: 'Larvae in fruits, entry holes, frass',
          prevention: 'Use pheromone traps, field sanitation',
          treatment: 'Emamectin benzoate, Spinosad'
        }
      ]
    }

    const pests = cropType ? pestDatabase[cropType] || [] : Object.values(pestDatabase).flat()

    return res.status(200).json({
      success: true,
      data: pests,
      message: 'Pest database retrieved successfully.'
    })
  } catch (error) {
    console.error('Get pest database error:', error)
    return res.status(500).json({
      success: false,
      message: 'Internal server error while fetching pest database.',
      error: error.message
    })
  }
}

export {
  detectPest,
  getDetectionHistory,
  saveDetection,
  getPestDatabase
}
