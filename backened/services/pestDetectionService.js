import axios from 'axios'

const OPENAI_API_KEY = process.env.OPENAI_API_KEY?.trim()
const OPENAI_MODEL =
  process.env.OPENAI_MODEL?.trim() || 'gpt-4.1-mini'

const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim()
const GEMINI_MODEL =
  process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash'

const normalizeSeverity = (value) => {
  if (!value) return 'medium'

  const lower = value.toString().toLowerCase()

  if (
    lower.includes('critical') ||
    lower.includes('very high') ||
    lower.includes('very_high')
  ) {
    return 'critical'
  }

  if (lower.includes('high')) return 'high'
  if (lower.includes('low')) return 'low'

  return 'medium'
}

const parseNumber = (value) => {
  if (typeof value === 'number') return value

  if (typeof value !== 'string') return 0

  const match = value.match(/\d+(?:\.\d+)?/)

  return match ? Number(match[0]) : 0
}

const toStringArray = (value) => {
  if (!value) return []

  if (Array.isArray(value)) {
    return value.filter(Boolean).map(String)
  }

  if (typeof value === 'string') {
    return value
      .split(/\n|\.|\-|\*|;/g)
      .map(item => item.trim())
      .filter(Boolean)
  }

  return [String(value)]
}

const extractResponseText = (data) => {
  if (!data) return ''

  // OpenAI response
  if (
    typeof data.output_text === 'string' &&
    data.output_text.trim()
  ) {
    return data.output_text.trim()
  }

  // OpenAI output format
  if (Array.isArray(data.output)) {
    return data.output
      .map(item => {
        if (!item || !Array.isArray(item.content)) {
          return ''
        }

        return item.content
          .map(part => {
            if (!part) return ''

            if (
              part.type === 'output_text' &&
              part.text
            ) {
              return part.text
            }

            if (part.text) return part.text

            return ''
          })
          .join('')
      })
      .join('\n')
      .trim()
  }

  // Gemini output
  if (Array.isArray(data.candidates)) {
    return data.candidates
      .map(candidate => {
        const parts =
          candidate?.content?.parts || []

        return parts
          .map(part => part.text || '')
          .join('')
      })
      .join('\n')
      .trim()
  }

  return ''
}

const parseJsonFromText = (text) => {
  if (!text || typeof text !== 'string') {
    return null
  }

  const cleaned = text.trim()

  try {
    return JSON.parse(cleaned)

  } catch (error) {

    const match =
      cleaned.match(/\{[\s\S]*\}/)

    if (match) {
      try {
        return JSON.parse(match[0])

      } catch (innerError) {
        return null
      }
    }

    return null
  }
}

const buildPrompt = ({
  imageUrl,
  cropType,
  symptoms,
  weather,
  infestation
}) => {

  return `
You are an expert plant pathologist and agricultural advisor for Indian farmers.

Analyze the uploaded crop image and identify the most likely disease or pest affecting the plant.

Crop type: ${cropType || 'unknown'}
Symptoms reported: ${symptoms || 'none'}
Weather conditions: ${weather || 'unspecified'}
Infestation level: ${infestation || 'unspecified'}

Image URL:
${imageUrl}

Please answer ONLY in valid JSON.

Required JSON format:

{
  "diseaseName": "",
  "diseaseType": "",
  "confidence": "",
  "severity": "",
  "symptoms": [],
  "summary": "",
  "recommendations": {
    "immediate": [],
    "shortTerm": [],
    "prevention": []
  },
  "followUp": {
    "urgency": "",
    "followUpRequired": false
  }
}

Do not include markdown.
Do not include extra explanation.
Only return JSON.
`
}

const normalizeAnalysis = (raw) => {

  if (!raw || typeof raw !== 'object') {

    return {
      diseaseName: 'Unknown condition',
      diseaseType: 'Unknown',
      confidence: 0,
      severity: 'medium',
      symptoms: [],
      summary:
        'The AI could not confidently identify the disease.',

      recommendations: {
        immediate: [],
        shortTerm: [],
        prevention: []
      },

      followUp: {
        urgency: 'routine',
        followUpRequired: false
      },

      rawOutput: ''
    }
  }

  return {

    diseaseName:
      raw.diseaseName ||
      raw.name ||
      'Unknown disease',

    diseaseType:
      raw.diseaseType ||
      raw.type ||
      'Unknown',

    confidence:
      parseNumber(raw.confidence) || 0,

    severity:
      normalizeSeverity(raw.severity),

    symptoms:
      toStringArray(raw.symptoms),

    summary:
      raw.summary ||
      'Analysis completed successfully.',

    recommendations: {

      immediate:
        toStringArray(
          raw.recommendations?.immediate
        ),

      shortTerm:
        toStringArray(
          raw.recommendations?.shortTerm
        ),

      prevention:
        toStringArray(
          raw.recommendations?.prevention
        )
    },

    followUp: {
      urgency:
        raw.followUp?.urgency ||
        'routine',

      followUpRequired:
        raw.followUp?.followUpRequired ||
        false
    }
  }
}

const callOpenAIImageAnalysis = async ({
  imageUrl,
  cropType,
  symptoms,
  weather,
  infestation
}) => {

  const prompt = buildPrompt({
    imageUrl,
    cropType,
    symptoms,
    weather,
    infestation
  })

  const response = await axios.post(

    'https://api.openai.com/v1/responses',

    {
      model: OPENAI_MODEL,

      input: [
        {
          role: 'user',

          content: [
            {
              type: 'input_text',
              text: prompt
            },

            {
              type: 'input_image',
              image_url: imageUrl
            }
          ]
        }
      ],

      max_output_tokens: 500,
      temperature: 0.3
    },

    {
      headers: {
        Authorization:
          `Bearer ${OPENAI_API_KEY}`,

        'Content-Type':
          'application/json'
      }
    }
  )

  const text =
    extractResponseText(response.data)

  const parsed =
    parseJsonFromText(text)

  const analysis =
    normalizeAnalysis(
      parsed || { summary: text }
    )

  analysis.rawOutput = text

  return analysis
}

const callGeminiImageAnalysis = async ({
  imageUrl,
  cropType,
  symptoms,
  weather,
  infestation
}) => {

  const prompt = buildPrompt({
    imageUrl,
    cropType,
    symptoms,
    weather,
    infestation
  })

  const response = await axios.post(

    `https://generativelanguage.googleapis.com/v1/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,

    {
      contents: [
        {
          parts: [
            {
              text: prompt
            }
          ]
        }
      ],

      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 500,
        topK: 1
      }
    },

    {
      headers: {
        'Content-Type':
          'application/json'
      },

      timeout: 120000,

      maxBodyLength: Infinity,

      maxContentLength: Infinity
    }
  )

  const text =
    extractResponseText(response.data)

  const parsed =
    parseJsonFromText(text)

  const analysis =
    normalizeAnalysis(
      parsed || { summary: text }
    )

  analysis.rawOutput = text

  return analysis
}

class PestDetectionService {

  async analyzeCropImage(data) {

    // Try OpenAI first
    if (OPENAI_API_KEY) {

      try {

        console.log(
          '[PestDetection] Trying OpenAI Vision...'
        )

        return await callOpenAIImageAnalysis(
          data
        )

      } catch (error) {

        console.error(
          '[PestDetection] OpenAI failed:',
          error.response?.status ||
          error.message
        )

        // fallback to Gemini
        if (GEMINI_API_KEY) {

          console.log(
            '[PestDetection] Falling back to Gemini Vision...'
          )

          return await callGeminiImageAnalysis(
            data
          )
        }
      }
    }

    // Direct Gemini
    if (GEMINI_API_KEY) {

      console.log(
        '[PestDetection] Using Gemini Vision...'
      )

      return await callGeminiImageAnalysis(
        data
      )
    }

    throw new Error(
      'No AI provider configured.'
    )
  }
}

export default PestDetectionService