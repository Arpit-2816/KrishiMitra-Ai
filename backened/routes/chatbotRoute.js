import express from 'express'
import ChatbotService from '../services/chatbotService.js'

const router = express.Router()

// POST /api/chatbot/chat
router.post('/chat', async (req, res) => {
  try {
    const { message, userId, context } = req.body

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      })
    }

    const chatbotService = new ChatbotService()
    const response = await chatbotService.generateResponse(message, userId, context)

    res.status(200).json({
      success: true,
      data: response,
      message: 'Response generated successfully'
    })

  } catch (error) {
    console.error('Chatbot error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to generate response',
      error: error.message
    })
  }
})

// POST /api/chatbot/agricultural-advice
router.post('/agricultural-advice', async (req, res) => {
  try {
    const { query, userId, context } = req.body

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Query is required'
      })
    }

    const chatbotService = new ChatbotService()
    const advice = await chatbotService.getAgriculturalAdvice(query, userId, context)

    res.status(200).json({
      success: true,
      data: advice,
      message: 'Agricultural advice generated successfully'
    })

  } catch (error) {
    console.error('Agricultural advice error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to generate agricultural advice',
      error: error.message
    })
  }
})

// POST /api/chatbot/market-insights
router.post('/market-insights', async (req, res) => {
  try {
    const { commodity, location, timeFrame, userId } = req.body

    if (!commodity || !location) {
      return res.status(400).json({
        success: false,
        message: 'Commodity and location are required'
      })
    }

    const chatbotService = new ChatbotService()
    const insights = await chatbotService.getMarketInsights(commodity, location, timeFrame)

    res.status(200).json({
      success: true,
      data: insights,
      message: 'Market insights generated successfully'
    })

  } catch (error) {
    console.error('Market insights error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to generate market insights',
      error: error.message
    })
  }
})

// POST /api/chatbot/weather-recommendations
router.post('/weather-recommendations', async (req, res) => {
  try {
    const { weather, cropType, plannedActivity, userId } = req.body

    if (!weather || !cropType) {
      return res.status(400).json({
        success: false,
        message: 'Weather data and crop type are required'
      })
    }

    const chatbotService = new ChatbotService()
    const recommendations = await chatbotService.getWeatherBasedRecommendations(weather, cropType, plannedActivity)

    res.status(200).json({
      success: true,
      data: recommendations,
      message: 'Weather recommendations generated successfully'
    })

  } catch (error) {
    console.error('Weather recommendations error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to generate weather recommendations',
      error: error.message
    })
  }
})

// POST /api/chatbot/pest-management
router.post('/pest-management', async (req, res) => {
  try {
    const { pestType, cropType, infestationLevel, location, userId } = req.body

    if (!pestType || !cropType) {
      return res.status(400).json({
        success: false,
        message: 'Pest type and crop type are required'
      })
    }

    const chatbotService = new ChatbotService()
    const advice = await chatbotService.getPestManagementAdvice(pestType, cropType, infestationLevel, location)

    res.status(200).json({
      success: true,
      data: advice,
      message: 'Pest management advice generated successfully'
    })

  } catch (error) {
    console.error('Pest management error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to generate pest management advice',
      error: error.message
    })
  }
})

// POST /api/chatbot/irrigation-schedule
router.post('/irrigation-schedule', async (req, res) => {
  try {
    const { cropType, soilType, area, location, userId } = req.body

    if (!cropType || !soilType || !area) {
      return res.status(400).json({
        success: false,
        message: 'Crop type, soil type, and area are required'
      })
    }

    const chatbotService = new ChatbotService()
    const schedule = await chatbotService.getIrrigationSchedule(cropType, soilType, area, location)

    res.status(200).json({
      success: true,
      data: schedule,
      message: 'Irrigation schedule generated successfully'
    })

  } catch (error) {
    console.error('Irrigation schedule error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to generate irrigation schedule',
      error: error.message
    })
  }
})

// POST /api/chatbot/subsidy-information
router.post('/subsidy-information', async (req, res) => {
  try {
    const { schemeType, state, farmerCategory, userId } = req.body

    if (!schemeType || !state) {
      return res.status(400).json({
        success: false,
        message: 'Scheme type and state are required'
      })
    }

    const chatbotService = new ChatbotService()
    const information = await chatbotService.getSubsidyInformation(schemeType, state, farmerCategory)

    res.status(200).json({
      success: true,
      data: information,
      message: 'Subsidy information generated successfully'
    })

  } catch (error) {
    console.error('Subsidy information error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to generate subsidy information',
      error: error.message
    })
  }
})

// GET /api/chatbot/history/:userId
router.get('/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params

    const chatbotService = new ChatbotService()
    const history = chatbotService.getConversationHistory(userId)

    res.status(200).json({
      success: true,
      data: history,
      message: 'Chat history retrieved successfully'
    })

  } catch (error) {
    console.error('Chat history error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve chat history',
      error: error.message
    })
  }
})

// POST /api/chatbot/translate
router.post('/translate', async (req, res) => {
  try {
    const { message, targetLanguage, userId } = req.body

    if (!message || !targetLanguage) {
      return res.status(400).json({
        success: false,
        message: 'Message and target language are required'
      })
    }

    const chatbotService = new ChatbotService()
    const translation = await chatbotService.translateMessage(message, targetLanguage)

    res.status(200).json({
      success: true,
      data: translation,
      message: 'Message translated successfully'
    })

  } catch (error) {
    console.error('Translation error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to translate message',
      error: error.message
    })
  }
})

// DELETE /api/chatbot/history/:userId
router.delete('/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params

    const chatbotService = new ChatbotService()
    chatbotService.clearHistory(userId)

    res.status(200).json({
      success: true,
      message: 'Chat history cleared successfully'
    })

  } catch (error) {
    console.error('Clear chat history error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to clear chat history',
      error: error.message
    })
  }
})

export default router
