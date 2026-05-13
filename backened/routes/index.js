import express from 'express';
import authRoutes from './auth.js';
import locationRoutes from './locations.js';
import cropRoutes from './crop.js';
import weatherRoutes from './weather.js';
import chatbotRoutes from './chatbot.js';
import pestDetectionRoutes from './pestDetectionRoute.js';

const router = express.Router();

// API routes
router.use('/auth', authRoutes);
router.use('/locations', locationRoutes);
router.use('/crop', cropRoutes);
router.use('/weather', weatherRoutes);
router.use('/chatbot', chatbotRoutes);
router.use('/pest-detection', pestDetectionRoutes);

// @desc    API health check
// @route   GET /api/health
// @access  Public
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'KrishiMitra API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// @desc    API info
// @route   GET /api/info
// @access  Public
router.get('/info', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      name: 'KrishiMitra AI API',
      description: 'Agricultural assistance API for Indian farmers',
      version: '1.0.0',
      endpoints: {
        auth: '/api/auth',
        locations: '/api/locations',
        crop: '/api/crop',
        weather: '/api/weather',
        chatbot: '/api/chatbot'
      },
      documentation: '/api/docs',
      health: '/api/health'
    }
  });
});

export default router;
