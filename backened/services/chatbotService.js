import axios from 'axios';
import { ChatSession, ChatMessage, ChatbotKnowledge } from '../models/Chatbot.js';

const LOG_PREFIX = '[ChatbotService]';

class ChatbotService {
  constructor() {
    this.maxHistoryLength = 10;
  }

  async generateResponse({ message, session, user }) {
    try {
      const startTime = Date.now();
      console.log(`${LOG_PREFIX} Incoming message:`, { message, sessionId: session?.sessionId, userId: user?._id });
      
      // Get conversation history from database
      const history = await ChatMessage.find({ session: session._id })
        .sort({ timestamp: -1 })
        .limit(this.maxHistoryLength)
        .lean();
      
      // Prepare context-aware prompt
      const prompt = this.buildPrompt(message, history, session, user);
      console.log(`${LOG_PREFIX} Prompt generated (length=${prompt.length}):`, prompt.slice(0, 1400));
      
      let response;
      let apiUsed = 'knowledge_base';
      
      // Try to get response from knowledge base first
      const knowledgeResponse = await this.searchKnowledgeBase(message, session.language);
      console.log(`${LOG_PREFIX} Knowledge base lookup result:`, knowledgeResponse);
      
      if (knowledgeResponse.confidence > 0.7) {
        response = {
          text: knowledgeResponse.answer,
          intent: knowledgeResponse.intent,
          entities: knowledgeResponse.entities,
          confidence: knowledgeResponse.confidence,
          suggestions: knowledgeResponse.relatedQuestions || []
        };
      } else {
        const openAiApiKey = process.env.OPENAI_API_KEY?.trim();
        const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
        const openAiModel = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
        const geminiModel = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';

        const hasOpenAI = Boolean(openAiApiKey);
        const hasGemini = Boolean(geminiApiKey);
        console.log(`${LOG_PREFIX} Provider availability: hasOpenAI=${hasOpenAI}, hasGemini=${hasGemini}, openaiKeyLen=${openAiApiKey?.length ?? 0}, geminiKeyLen=${geminiApiKey?.length ?? 0}`);

        if (!hasOpenAI && !hasGemini) {
          console.warn(`${LOG_PREFIX} No AI provider keys available - returning knowledge base fallback.`);
          return {
            text: knowledgeResponse.answer || 'Sorry, I am unable to answer right now. Please try again later.',
            intent: knowledgeResponse.intent || 'fallback',
            entities: knowledgeResponse.entities || {},
            confidence: knowledgeResponse.confidence || 0,
            suggestions: knowledgeResponse.relatedQuestions || [],
            processingTime: Date.now() - startTime,
            apiUsed: 'knowledge_base'
          };
        }

        // Try AI APIs for better response
        try {
          if (hasOpenAI) {
            console.log(`${LOG_PREFIX} Using OpenAI model=${openAiModel}`);
            response = await this.callOpenAI(prompt, openAiApiKey, openAiModel);
            apiUsed = 'openai';
          } else {
            console.log(`${LOG_PREFIX} Using Gemini model=${geminiModel}`);
            response = await this.callGemini(prompt, geminiApiKey, geminiModel);
            apiUsed = 'gemini';
          }
        } catch (aiError) {
          console.error(`${LOG_PREFIX} Primary AI provider failed:`, aiError?.message || aiError);

          if (hasOpenAI && openAiModel !== 'gpt-3.5-turbo') {
            console.log(`${LOG_PREFIX} Retrying OpenAI with gpt-3.5-turbo fallback`);
            try {
              response = await this.callOpenAI(prompt, openAiApiKey, 'gpt-3.5-turbo');
              apiUsed = 'openai';
            } catch (fallbackError) {
              console.error(`${LOG_PREFIX} OpenAI fallback failed:`, fallbackError?.message || fallbackError);
            }
          }

          if (!response && hasGemini) {
            try {
              console.log(`${LOG_PREFIX} Falling back to Gemini model=${geminiModel}`);
              response = await this.callGemini(prompt, geminiApiKey, geminiModel);
              apiUsed = 'gemini';
            } catch (geminiError) {
              console.error(`${LOG_PREFIX} Gemini fallback failed:`, geminiError?.message || geminiError);
              const isNotFound = geminiError?.response?.status === 404;
              if (isNotFound && geminiModel !== 'gemini-2.5-flash') {
                try {
                  console.log(`${LOG_PREFIX} Gemini model ${geminiModel} not found; retrying with gemini-2.5-flash`);
                  response = await this.callGemini(prompt, geminiApiKey, 'gemini-2.5-flash');
                  apiUsed = 'gemini';
                } catch (secondGeminiError) {
                  console.error(`${LOG_PREFIX} Gemini second fallback failed:`, secondGeminiError?.message || secondGeminiError);
                }
              }
            }
          }

          if (!response) {
            response = {
              text: knowledgeResponse.answer || 'Sorry, I am unable to answer right now. Please try again later.',
              intent: knowledgeResponse.intent || 'fallback',
              entities: knowledgeResponse.entities || {},
              confidence: knowledgeResponse.confidence || 0,
              suggestions: knowledgeResponse.relatedQuestions || [],
            };
          }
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
      if (keywords.length === 0) {
        return { confidence: 0 };
      }
      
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
      .replace(/[^a-z0-9\s]+/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.includes(word))
      .slice(0, 5);
  }

  buildPrompt(message, history, session, user) {
    const context = session.context || {};
    const recentMessages = history.slice(0, 3).reverse();
    const conversationHistory = recentMessages.length > 0
      ? recentMessages.map(h => h.sender === 'bot'
          ? `Assistant: ${h.message}`
          : `User: ${h.message}`)
          .join('\n\n')
      : 'No prior conversation history.';
    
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
    
    Recent conversation:
    ${conversationHistory}
    
    Current user message: ${message}
    `

    return `${systemPrompt}\n\nUser: ${message}\nAssistant:`
  }

  async callOpenAI(prompt, apiKey, model = 'gpt-3.5-turbo') {
    if (!apiKey) {
      throw new Error('OpenAI API key is not configured');
    }

    try {
      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 600,
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      console.log(`${LOG_PREFIX} OpenAI response status=${response.status}`);

      const text = response?.data?.choices?.[0]?.message?.content || response?.data?.choices?.[0]?.text;
      if (!text) {
        throw new Error('OpenAI response did not contain usable text');
      }

      return {
        text: text.toString().trim(),
        intent: 'general',
        entities: {},
        confidence: 0.92,
        suggestions: []
      };
    } catch (error) {
      console.error(`${LOG_PREFIX} OpenAI API error:`, {
        message: error.message,
        responseData: error.response?.data,
        status: error.response?.status
      });
      throw error;
    }
  }

  async callGemini(prompt, apiKey, model = 'gemini-pro') {
    if (!apiKey) {
      throw new Error('Gemini API key is not configured');
    }

    try {
      const response = await axios.post(`https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`, {
        contents: [{
          parts: [{ text: prompt }]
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

      console.log(`${LOG_PREFIX} Gemini response status=${response.status}`);

      const candidate = response?.data?.candidates?.[0];
      let text = '';

      if (candidate?.content) {
        const content = candidate.content;

        if (Array.isArray(content)) {
          text = content
            .map(item => item.parts?.map(part => part.text || '').join('') || '')
            .join(' ')
            .trim();
        } else if (typeof content === 'string') {
          text = content.trim();
        } else if (content.parts && Array.isArray(content.parts)) {
          text = content.parts
            .map(part => part.text || '')
            .join(' ')
            .trim();
        }
      }

      if (!text && response?.data?.output?.[0]?.content) {
        const outputContent = response.data.output[0].content;
        if (Array.isArray(outputContent)) {
          text = outputContent
            .map(item => item.parts?.map(part => part.text || '').join('') || '')
            .join(' ')
            .trim();
        } else if (typeof outputContent === 'string') {
          text = outputContent.trim();
        } else if (outputContent.parts && Array.isArray(outputContent.parts)) {
          text = outputContent.parts
            .map(part => part.text || '')
            .join(' ')
            .trim();
        }
      }

      if (!text) {
        throw new Error('Gemini response did not contain usable text');
      }

      return {
        text,
        intent: 'general',
        entities: {},
        confidence: 0.85,
        suggestions: []
      };
    } catch (error) {
      console.error(`${LOG_PREFIX} Gemini API error:`, {
        message: error.message,
        responseData: error.response?.data,
        status: error.response?.status
      });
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
