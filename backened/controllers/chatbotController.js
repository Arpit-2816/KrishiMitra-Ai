import { ChatSession, ChatMessage, ChatbotKnowledge } from '../models/Chatbot.js';
import ChatbotService from '../services/chatbotService.js';
import { validationResult } from 'express-validator';
import { v4 as uuidv4 } from 'uuid';

// @desc    Send message to chatbot
// @route   POST /api/chatbot/ask
// @access  Private
const sendMessage = async (req, res) => {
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

    const { message, sessionId, language = 'en' } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    const chatbotService = new ChatbotService();
    
    // Get or create session
    let session;
    if (sessionId) {
      session = await ChatSession.findOne({
        sessionId,
        user: req.user.id,
        status: 'active'
      });
    }

    if (!session) {
      session = new ChatSession({
        sessionId: uuidv4(),
        user: req.user.id,
        language,
        context: {
          location: {
            state: req.user.profile?.state || '',
            district: req.user.profile?.district || '',
            ward: req.user.profile?.ward || ''
          }
        }
      });
      await session.save();
    }

    // Save user message
    const userMessage = new ChatMessage({
      session: session._id,
      message: message.trim(),
      sender: 'user',
      messageType: 'text'
    });
    await userMessage.save();

    // Get bot response
    const botResponse = await chatbotService.generateResponse({
      message: message.trim(),
      session,
      user: req.user
    });

    const botText = (botResponse?.text && botResponse.text.toString().trim())
      ? botResponse.text.toString().trim()
      : 'I apologize, I am unable to answer right now. Please try again later.';

    // Save bot message
    const botMessage = new ChatMessage({
      session: session._id,
      message: botText,
      sender: 'bot',
      messageType: 'text',
      metadata: {
        intent: botResponse?.intent || 'fallback',
        entities: botResponse?.entities || {},
        confidence: typeof botResponse?.confidence === 'number' ? botResponse.confidence : 0,
        processingTime: typeof botResponse?.processingTime === 'number' ? botResponse.processingTime : 0,
        apiUsed: botResponse?.apiUsed || 'none'
      }
    });
    await botMessage.save();

    // Update session activity
    session.lastActivity = new Date();
    await session.save();

    res.status(200).json({
      success: true,
      data: {
        sessionId: session.sessionId,
        message: {
          id: botMessage._id,
          text: botText,
          sender: 'bot',
          timestamp: botMessage.timestamp,
          metadata: botMessage.metadata
        },
        suggestions: botResponse.suggestions || []
      },
      message: 'Response generated successfully'
    });

  } catch (error) {
    console.error('Chatbot message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate response',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get chat history
// @route   GET /api/chatbot/history/:sessionId
// @access  Private
const getChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Verify session belongs to user
    const session = await ChatSession.findOne({
      sessionId,
      user: req.user.id
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Chat session not found'
      });
    }

    // Get messages with pagination
    const skip = (page - 1) * limit;
    const messages = await ChatMessage.find({ session: session._id })
      .sort({ timestamp: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ChatMessage.countDocuments({ session: session._id });

    res.status(200).json({
      success: true,
      data: {
        sessionId: session.sessionId,
        messages,
        session: {
          language: session.language,
          context: session.context,
          startedAt: session.startedAt,
          lastActivity: session.lastActivity
        },
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chat history',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all chat sessions
// @route   GET /api/chatbot/sessions
// @access  Private
const getChatSessions = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    // Get sessions with pagination
    const skip = (page - 1) * limit;
    const sessions = await ChatSession.find({ user: req.user.id })
      .sort({ lastActivity: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const sessionsWithLastMessage = await Promise.all(sessions.map(async (session) => {
      const lastMessage = await ChatMessage.findOne({ session: session._id })
        .sort({ timestamp: -1 })
        .select('message sender timestamp');

      return {
        ...session.toObject(),
        lastMessage
      };
    }));

    const total = await ChatSession.countDocuments({ user: req.user.id });

    res.status(200).json({
      success: true,
      data: {
        sessions: sessionsWithLastMessage,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get chat sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chat sessions',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    End chat session
// @route   POST /api/chatbot/end/:sessionId
// @access  Private
const endChatSession = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await ChatSession.findOneAndUpdate(
      { sessionId, user: req.user.id },
      { 
        status: 'ended',
        endedAt: new Date()
      },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Chat session not found'
      });
    }

    res.status(200).json({
      success: true,
      data: session,
      message: 'Chat session ended successfully'
    });

  } catch (error) {
    console.error('End chat session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to end chat session',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Rate chatbot response
// @route   POST /api/chatbot/rate/:messageId
// @access  Private
const rateMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { helpful, rating, comment, reported, reason } = req.body;

    const message = await ChatMessage.findOne({
      _id: messageId,
      sender: 'bot'
    }).populate({
      path: 'session',
      match: { user: req.user.id }
    });

    if (!message || !message.session) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Update feedback
    message.feedback = {
      helpful,
      rating,
      comment,
      reported: reported || false,
      reason
    };

    await message.save();

    res.status(200).json({
      success: true,
      data: message,
      message: 'Feedback saved successfully'
    });

  } catch (error) {
    console.error('Rate message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get chatbot suggestions
// @route   GET /api/chatbot/suggestions
// @access  Private
const getSuggestions = async (req, res) => {
  try {
    const { category, language = 'en' } = req.query;

    const chatbotService = new ChatbotService();
    const suggestions = await chatbotService.getSuggestions({
      category,
      language,
      user: req.user
    });

    res.status(200).json({
      success: true,
      data: suggestions
    });

  } catch (error) {
    console.error('Get suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch suggestions',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export {
  sendMessage,
  getChatHistory,
  getChatSessions,
  endChatSession,
  rateMessage,
  getSuggestions
};
