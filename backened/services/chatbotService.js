import axios from 'axios';
import { ChatSession, ChatMessage, ChatbotKnowledge } from '../models/Chatbot.js';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

class ChatbotService {
  constructor() {
    this.maxHistoryLength = 10;
  }

  async generateResponse({ message, session, user }) {
    try {
      const startTime = Date.now();
      
      // Get conversation history from database
      const history = await ChatMessage.find({ session: session._id })
        .sort({ timestamp: -1 })
        .limit(this.maxHistoryLength)
        .lean();
      
      // Prepare context-aware prompt
      const prompt = this.buildPrompt(message, history, session, user);
      
      let response;
      let apiUsed = 'knowledge_base';
      
      // Try to get response from knowledge base first
      const knowledgeResponse = await this.searchKnowledgeBase(message, session.language);
      
      if (knowledgeResponse.confidence > 0.7) {
        response = {
          text: knowledgeResponse.answer,
          intent: knowledgeResponse.intent,
          entities: knowledgeResponse.entities,
          confidence: knowledgeResponse.confidence,
          suggestions: knowledgeResponse.relatedQuestions || []
        };
      } else {
        // Try AI APIs for better response
        try {
          response = await this.callOpenAI(prompt);
          apiUsed = 'openai';
        } catch (openaiError) {
          console.log('OpenAI failed, trying Gemini:', openaiError.message);
          response = await this.callGemini(prompt);
          apiUsed = 'gemini';
        }
      }

      const processingTime = Date.now() - startTime;

      return {
        ...response,
        processingTime,
        apiUsed
      };

    } catch (error) {
      console.error('Chatbot service error:', error);
      return {
        text: 'I apologize, but I\'m having trouble processing your request right now. Please try again later.',
        intent: 'error',
        entities: {},
        confidence: 0,
        suggestions: [],
        processingTime: 0,
        apiUsed: 'none'
      };
    }
  }

  async searchKnowledgeBase(message, language = 'en') {
    try {
      // Extract keywords from message
      const keywords = this.extractKeywords(message);
      
      // Search knowledge base
      const knowledgeItems = await ChatbotKnowledge.find({
        $and: [
          { isActive: true },
          { language: language },
          {
            $or: [
              { question: { $regex: keywords.join('|'), $options: 'i' } },
              { keywords: { $in: keywords } }
            ]
          }
        ]
      }).sort({ confidence: -1, priority: -1 }).limit(5);

      if (knowledgeItems.length > 0) {
        const bestMatch = knowledgeItems[0];
        return {
          answer: bestMatch.answer,
          intent: bestMatch.category,
          entities: {},
          confidence: bestMatch.confidence,
          relatedQuestions: bestMatch.relatedQuestions.map(q => q.question)
        };
      }

      return { confidence: 0 };

    } catch (error) {
      console.error('Knowledge base search error:', error);
      return { confidence: 0 };
    }
  }

  extractKeywords(message) {
    // Simple keyword extraction - in production, use NLP libraries
    const stopWords = ['the', 'is', 'at', 'which', 'on', 'and', 'a', 'to', 'are', 'as', 'was', 'were', 'been', 'be', 'have', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'what', 'how', 'when', 'where', 'why', 'who'];
    
    return message.toLowerCase()
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.includes(word))
      .slice(0, 5);
  }

  buildPrompt(message, history, session, user) {
    const context = session.context || {};
    
    let systemPrompt = `You are KrishiMitra AI, an expert agricultural assistant for Indian farmers. 
    Provide helpful, accurate, and practical advice on farming, crop management, 
    soil health, weather conditions, pest control, irrigation, and market prices.
    
    Guidelines:
    - Always consider Indian agricultural context and local conditions
    - Provide advice in both English and Hindi when appropriate
    - Be specific and actionable
    - Consider seasonal factors and regional variations
    - Prioritize sustainable and organic farming practices
    - Reference government schemes and subsidies when relevant
    - Ask clarifying questions if the user's request is unclear
    - Be encouraging and supportive
    - Provide practical, low-cost solutions suitable for small farmers
    
    User context: ${JSON.stringify({
      location: context.location,
      crop: context.crop,
      season: context.season,
      farmSize: user.profile?.farmSize
    }, null, 2)}
    
    Recent conversation: ${history.slice(-3).reverse().map(h => `User: ${h.message}\nAssistant: ${h.sender === 'bot' ? h.message : 'N/A'}`).join('\n\n')}
    
    Current user message: ${message}
    `

    return `${systemPrompt}\n\nUser: ${message}\nAssistant:`
  }

  async callOpenAI(prompt) {
    try {
      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 500,
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      return {
        text: response.data.choices[0].message.content,
        intent: 'general',
        entities: {},
        confidence: 0.9,
        suggestions: []
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw error;
    }
  }

  async callGemini(prompt) {
    try {
      const response = await axios.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, {
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 1,
          maxOutputTokens: 500
        }
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return {
        text: response.data.candidates[0].content.parts[0].text,
        intent: 'general',
        entities: {},
        confidence: 0.85,
        suggestions: []
      };
    } catch (error) {
      console.error('Gemini API error:', error);
      throw error;
    }
  }

  async getSuggestions({ category, language = 'en', user }) {
    try {
      let query = { isActive: true, language };
      
      if (category && category !== 'all') {
        query.category = category;
      }

      const suggestions = await ChatbotKnowledge.find(query)
        .sort({ priority: -1, confidence: -1 })
        .limit(10)
        .select('question category priority');

      return suggestions.map(item => ({
        text: item.question,
        category: item.category,
        priority: item.priority
      }));

    } catch (error) {
      console.error('Get suggestions error:', error);
      return [];
    }
  }
}

export default ChatbotService;
