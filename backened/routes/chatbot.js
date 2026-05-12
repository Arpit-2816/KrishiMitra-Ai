import express from 'express';
import { body } from 'express-validator';
import {
  sendMessage,
  getChatHistory,
  getChatSessions,
  endChatSession,
  rateMessage,
  getSuggestions
} from '../controllers/chatbotController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// Validation rules
const messageValidation = [
  body('message').trim().isLength({ min: 1, max: 1000 }).withMessage('Message must be between 1 and 1000 characters')
];

const ratingValidation = [
  body('helpful').isBoolean().withMessage('Helpful rating is required'),
  body('rating').isInt({ min: 1, max: 5 }).optional().withMessage('Rating must be between 1 and 5'),
  body('comment').trim().isLength({ max: 500 }).optional().withMessage('Comment must be less than 500 characters'),
  body('reported').isBoolean().optional().withMessage('Reported must be a boolean'),
  body('reason').trim().isLength({ max: 200 }).optional().withMessage('Reason must be less than 200 characters')
];

// All chatbot routes require authentication
router.use(authenticate);

// @desc    Send message to chatbot
// @route   POST /api/chatbot/ask
// @access  Private
router.post('/ask', messageValidation, sendMessage);

// @desc    Get chat history
// @route   GET /api/chatbot/history/:sessionId
// @access  Private
router.get('/history/:sessionId', getChatHistory);

// @desc    Get all chat sessions
// @route   GET /api/chatbot/sessions
// @access  Private
router.get('/sessions', getChatSessions);

// @desc    End chat session
// @route   POST /api/chatbot/end/:sessionId
// @access  Private
router.post('/end/:sessionId', endChatSession);

// @desc    Rate chatbot response
// @route   POST /api/chatbot/rate/:messageId
// @access  Private
router.post('/rate/:messageId', ratingValidation, rateMessage);

// @desc    Get chatbot suggestions
// @route   GET /api/chatbot/suggestions
// @access  Private
router.get('/suggestions', getSuggestions);

export default router;
