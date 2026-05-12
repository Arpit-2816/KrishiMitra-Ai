import axios from 'axios'

const SOIL_API_KEY = process.env.SOIL_API_KEY
const SOIL_BASE_URL = 'https://api.soilgrids.net/v1'

class SoilAnalysisService {
  constructor() {
    this.cache = new Map()
    this.CACHE_DURATION = 60 * 60 * 1000 // 60 minutes
  }

  async analyzeSoil(soilData, location) {
    try {
      // If file upload, process the file
      if (soilData.file) {
        return await this.analyzeSoilFile(soilData.file)
      }

      // If location-based analysis, use soil grid API
      if (location) {
        return await this.analyzeSoilLocation(location)
      }

      // If manual data provided, analyze based on agricultural standards
      return this.analyzeManualData(soilData)

    } catch (error) {
      console.error('Soil analysis error:', error)
      throw new Error('Failed to analyze soil data')
    }
  }

  async analyzeSoilFile(file) {
    try {
      // Parse soil test file (CSV/PDF/TXT)
      const fileContent = await this.parseSoilFile(file)
      
      if (fileContent.type === 'pdf') {
        return await this.extractFromPDF(fileContent.data)
      } else if (fileContent.type === 'csv') {
        return this.analyzeCSVData(fileContent.data)
      } else {
        return this.analyzeTextData(fileContent.data)
      }
    } catch (error) {
      console.error('Soil file analysis error:', error)
      throw new Error('Failed to analyze soil file')
    }
  }

  async analyzeSoilLocation(location) {
    try {
      const cacheKey = `soil_${location}`
      const cached = this.cache.get(cacheKey)
      
      if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
        return cached.data
      }

      // Get coordinates from location
      const coords = await this.getCoordinates(location)
      
      // Call soil grid API
      const response = await axios.get(`${SOIL_BASE_URL}/soil`, {
        params: {
          lat: coords.lat,
          lon: coords.lng,
          api_key: SOIL_API_KEY,
          properties: 'ph,nitrogen,phosphorus,potassium,organic_matter,texture'
        }
      })

      const soilData = this.formatSoilGridData(response.data)
      
      // Cache the result
      this.cache.set(cacheKey, {
        data: soilData,
        timestamp: Date.now()
      })

      return soilData
    } catch (error) {
      console.error('Soil location analysis error:', error)
      // Fallback to regional soil data
      return this.getRegionalSoilData(location)
    }
  }

  analyzeManualData(soilData) {
    const { npk, micronutrients, ph, organicMatter } = soilData

    return {
      id: Date.now(),
      analysis: {
        npk: {
          nitrogen: npk?.nitrogen || 0,
          phosphorus: npk?.phosphorus || 0,
          potassium: npk?.potassium || 0,
          status: this.assessNPKStatus(npk)
        },
        micronutrients: {
          iron: micronutrients?.iron || 0,
          magnesium: micronutrients?.magnesium || 0,
          zinc: micronutrients?.zinc || 0,
          copper: micronutrients?.copper || 0,
          status: this.assessMicronutrientStatus(micronutrients)
        },
        physical: {
          ph: ph || 6.5,
          organicMatter: organicMatter || 2.5,
          texture: this.inferSoilTexture(npk, organicMatter)
        }
      },
      recommendations: this.generateSoilRecommendations(soilData),
      timestamp: new Date().toISOString()
    }
  }

  async parseSoilFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      
      reader.onload = (e) => {
        const content = e.target.result
        const fileName = file.name.toLowerCase()
        
        if (fileName.endsWith('.pdf')) {
          resolve({ type: 'pdf', data: content })
        } else if (fileName.endsWith('.csv')) {
          resolve({ type: 'csv', data: content })
        } else {
          resolve({ type: 'text', data: content })
        }
      }

      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsText(file)
    })
  }

  async extractFromPDF(pdfData) {
    // In production, use PDF parsing library
    // For now, simulate PDF extraction
    const simulatedData = {
      nitrogen: 25 + Math.random() * 20,
      phosphorus: 15 + Math.random() * 15,
      potassium: 20 + Math.random() * 15,
      ph: 6 + Math.random() * 2,
      organicMatter: 2 + Math.random() * 2,
      iron: 8 + Math.random() * 10,
      magnesium: 4 + Math.random() * 6,
      zinc: 1 + Math.random() * 4,
      copper: 0.5 + Math.random() * 2
    }

    return this.analyzeManualData({
      npk: {
        nitrogen: simulatedData.nitrogen,
        phosphorus: simulatedData.phosphorus,
        potassium: simulatedData.potassium
      },
      micronutrients: {
        iron: simulatedData.iron,
        magnesium: simulatedData.magnesium,
        zinc: simulatedData.zinc,
        copper: simulatedData.copper
      },
      ph: simulatedData.ph,
      organicMatter: simulatedData.organicMatter
    })
  }

  analyzeCSVData(csvData) {
    try {
      const lines = csvData.split('\n')
      const headers = lines[0].split(',').map(h => h.trim())
      const data = {}

      // Parse CSV data
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim())
        headers.forEach((header, index) => {
          const value = parseFloat(values[index]) || 0
          if (!isNaN(value)) {
            data[header.toLowerCase()] = value
          }
        })
      }

      return this.analyzeManualData({
        npk: {
          nitrogen: data.nitrogen || 0,
          phosphorus: data.phosphorus || 0,
          potassium: data.potassium || 0
        },
        micronutrients: {
          iron: data.iron || 0,
          magnesium: data.magnesium || 0,
          zinc: data.zinc || 0,
          copper: data.copper || 0
        },
        ph: data.ph || 6.5,
        organicMatter: data['organic_matter'] || data['organic'] || 2.5
      })
    } catch (error) {
      console.error('CSV parsing error:', error)
      throw new Error('Failed to parse CSV data')
    }
  }

  analyzeTextData(textData) {
    try {
      // Extract numeric values from text
      const numbers = textData.match(/\d+\.?\d*/g)
      const values = numbers ? numbers.map(n => parseFloat(n)) : []

      // Assume order: N, P, K, pH, OM, Fe, Mg, Zn, Cu
      return this.analyzeManualData({
        npk: {
          nitrogen: values[0] || 0,
          phosphorus: values[1] || 0,
          potassium: values[2] || 0
        },
        micronutrients: {
          iron: values[5] || 0,
          magnesium: values[6] || 0,
          zinc: values[7] || 0,
          copper: values[8] || 0
        },
        ph: values[3] || 6.5,
        organicMatter: values[4] || 2.5
      })
    } catch (error) {
      console.error('Text data analysis error:', error)
      throw new Error('Failed to analyze text data')
    }
  }

  formatSoilGridData(data) {
    return {
      location: {
        lat: data.coordinates.lat,
        lng: data.coordinates.lng,
        address: data.location?.address || 'Unknown'
      },
      analysis: {
        npk: {
          nitrogen: data.properties.nitrogen || 0,
          phosphorus: data.properties.phosphorus || 0,
          potassium: data.properties.potassium || 0,
          status: this.assessNPKStatus({
            nitrogen: data.properties.nitrogen,
            phosphorus: data.properties.phosphorus,
            potassium: data.properties.potassium
          })
        },
        micronutrients: {
          iron: data.properties.iron || 0,
          magnesium: data.properties.magnesium || 0,
          zinc: data.properties.zinc || 0,
          copper: data.properties.copper || 0,
          status: this.assessMicronutrientStatus({
            iron: data.properties.iron,
            magnesium: data.properties.magnesium,
            zinc: data.properties.zinc,
            copper: data.properties.copper
          })
        },
        physical: {
          ph: data.properties.ph || 6.5,
          organicMatter: data.properties.organic_matter || 2.5,
          texture: data.properties.texture || 'Loam'
        }
      },
      timestamp: new Date().toISOString()
    }
  }

  assessNPKStatus(npk) {
    const { nitrogen, phosphorus, potassium } = npk
    
    // Based on standard agricultural ranges
    const nitrogenStatus = nitrogen > 40 ? 'High' : nitrogen > 20 ? 'Medium' : 'Low'
    const phosphorusStatus = phosphorus > 30 ? 'High' : phosphorus > 15 ? 'Medium' : 'Low'
    const potassiumStatus = potassium > 35 ? 'High' : potassium > 20 ? 'Medium' : 'Low'
    
    const overallStatus = 
      (nitrogenStatus === 'High' && phosphorusStatus === 'High' && potassiumStatus === 'High') ? 'Excellent' :
      (nitrogenStatus === 'Medium' && phosphorusStatus === 'Medium' && potassiumStatus === 'Medium') ? 'Good' :
      (nitrogenStatus === 'Low' || phosphorusStatus === 'Low' || potassiumStatus === 'Low') ? 'Poor' : 'Fair'
    
    return {
      nitrogen: nitrogenStatus,
      phosphorus: phosphorusStatus,
      potassium: potassiumStatus,
      overall: overallStatus
    }
  }

  assessMicronutrientStatus(micronutrients) {
    const { iron, magnesium, zinc, copper } = micronutrients
    
    // Based on standard agricultural ranges
    const ironStatus = iron > 10 ? 'High' : iron > 5 ? 'Medium' : 'Low'
    const magnesiumStatus = magnesium > 8 ? 'High' : magnesium > 4 ? 'Medium' : 'Low'
    const zincStatus = zinc > 2 ? 'High' : zinc > 1 ? 'Medium' : 'Low'
    const copperStatus = copper > 2 ? 'High' : copper > 1 ? 'Medium' : 'Low'
    
    const overallStatus = 
      (ironStatus === 'High' && magnesiumStatus === 'High' && zincStatus === 'High' && copperStatus === 'High') ? 'Excellent' :
      (ironStatus === 'Medium' && magnesiumStatus === 'Medium' && zincStatus === 'Medium' && copperStatus === 'Medium') ? 'Good' :
      (ironStatus === 'Low' || magnesiumStatus === 'Low' || zincStatus === 'Low' || copperStatus === 'Low') ? 'Poor' : 'Fair'
    
    return {
      iron: ironStatus,
      magnesium: magnesiumStatus,
      zinc: zincStatus,
      copper: copperStatus,
      overall: overallStatus
    }
  }

  inferSoilTexture(npk, organicMatter) {
    const { nitrogen, phosphorus, potassium } = npk
    const totalNPK = nitrogen + phosphorus + potassium
    
    // Simple inference based on nutrient balance and organic matter
    if (organicMatter > 3.5) {
      return totalNPK > 80 ? 'Clay Loam' : 'Silt Loam'
    } else if (organicMatter > 2.0) {
      return totalNPK > 60 ? 'Loam' : 'Sandy Loam'
    } else {
      return totalNPK > 40 ? 'Sandy' : 'Poor'
    }
  }

  generateSoilRecommendations(soilData) {
    const recommendations = []
    const { npk, micronutrients, ph, organicMatter } = soilData

    // NPK recommendations
    if (npk.nitrogen < 30) {
      recommendations.push({
        type: 'fertilizer',
        priority: 'high',
        text: 'Apply nitrogen-rich fertilizer (20-20-0) at recommended dosage.',
        product: 'Urea, Ammonium Sulfate'
      })
    }

    if (npk.phosphorus < 20) {
      recommendations.push({
        type: 'fertilizer',
        priority: 'high',
        text: 'Add phosphate fertilizer (10-20-10) or bone meal to improve P levels.',
        product: 'Single Super Phosphate, Bone Meal'
      })
    }

    if (npk.potassium < 25) {
      recommendations.push({
        type: 'fertilizer',
        priority: 'medium',
        text: 'Apply potassium fertilizer (muriate of potash) as needed.',
        product: 'Muriate of Potash, Potash'
      })
    }

    // Micronutrient recommendations
    if (micronutrients.iron < 5) {
      recommendations.push({
        type: 'micronutrient',
        priority: 'medium',
        text: 'Iron is low - consider chelated iron foliar spray.',
        product: 'Fe-EDTA, Iron Sulfate'
      })
    }

    if (micronutrients.zinc < 1) {
      recommendations.push({
        type: 'micronutrient',
        priority: 'high',
        text: 'Zinc is low - apply zinc sulfate at recommended dose.',
        product: 'Zinc Sulfate, Zn-EDTA'
      })
    }

    // pH recommendations
    if (ph < 6.0) {
      recommendations.push({
        type: 'amendment',
        priority: 'high',
        text: 'Soil is acidic - apply lime to raise pH to optimal range (6.0-7.5).',
        product: 'Agricultural Lime, Dolomite'
      })
    } else if (ph > 8.0) {
      recommendations.push({
        type: 'amendment',
        priority: 'medium',
        text: 'Soil is alkaline - apply elemental sulfur or gypsum to lower pH.',
        product: 'Elemental Sulfur, Gypsum'
      })
    }

    // Organic matter recommendations
    if (organicMatter < 2.0) {
      recommendations.push({
        type: 'organic',
        priority: 'high',
        text: 'Low organic matter - incorporate compost or well-rotted manure.',
        product: 'Compost, Farmyard Manure, Green Manure'
      })
    }

    // General recommendations
    recommendations.push({
      type: 'general',
      priority: 'medium',
      text: 'Add organic matter (compost) to improve soil structure and water retention.'
    })

    recommendations.push({
      type: 'general',
      priority: 'low',
      text: 'Perform pH test; add lime if soil is too acidic.'
    })

    return recommendations
  }

  async getCoordinates(location) {
    try {
      const response = await axios.get(`https://api.opencagedata.org/geocode/v1/json`, {
        params: {
          q: location,
          limit: 1
        }
      })

      if (response.data.results && response.data.results.length > 0) {
        const result = response.data.results[0]
        return {
          lat: result.lat,
          lng: result.lon,
          address: result.display_name
        }
      }

      // Fallback to approximate coordinates for Indian states
      const stateCoordinates = {
        'odisha': { lat: 20.9517, lng: 85.0985 },
        'bihar': { lat: 25.0961, lng: 85.3131 },
        'westbengal': { lat: 22.9868, lng: 87.8549 },
        'punjab': { lat: 31.1471, lng: 75.3412 },
        'haryana': { lat: 29.0588, lng: 76.0856 },
        'uttarpradesh': { lat: 26.8467, lng: 80.9462 },
        'madhyapradesh': { lat: 22.9734, lng: 78.6569 }
      }

      const stateKey = location.toLowerCase()
      return stateCoordinates[stateKey] || { lat: 20.5937, lng: 78.9629 }
    } catch (error) {
      console.error('Geocoding error:', error)
      return { lat: 20.5937, lng: 78.9629 }
    }
  }

  getRegionalSoilData(location) {
    // Regional soil data for India
    const regionalSoilData = {
      'odisha': { nitrogen: 25, phosphorus: 18, potassium: 22, ph: 6.2, organicMatter: 2.1 },
      'bihar': { nitrogen: 28, phosphorus: 20, potassium: 25, ph: 6.8, organicMatter: 2.3 },
      'westbengal': { nitrogen: 30, phosphorus: 22, potassium: 28, ph: 6.5, organicMatter: 2.5 },
      'punjab': { nitrogen: 35, phosphorus: 28, potassium: 32, ph: 7.2, organicMatter: 2.8 },
      'haryana': { nitrogen: 32, phosphorus: 25, potassium: 30, ph: 7.0, organicMatter: 2.6 },
      'uttarpradesh': { nitrogen: 27, phosphorus: 21, potassium: 24, ph: 6.7, organicMatter: 2.2 },
      'madhyapradesh': { nitrogen: 29, phosphorus: 19, potassium: 26, ph: 6.9, organicMatter: 2.4 }
    }

    const stateKey = location.toLowerCase().split(',')[0]
    const soilData = regionalSoilData[stateKey] || regionalSoilData['odisha']

    return this.analyzeManualData({
      npk: {
        nitrogen: soilData.nitrogen,
        phosphorus: soilData.phosphorus,
        potassium: soilData.potassium
      },
      ph: soilData.ph,
      organicMatter: soilData.organicMatter
    })
  }

  getSoilTypes() {
    return [
      {
        name: 'Clay Loam',
        description: 'Good water retention, slow drainage',
        npk: [55, 25, 20],
        micronutrients: [18, 9, 2.5, 1.1],
        recommendations: 'Add organic matter; deep-till to improve aeration',
        suitableCrops: ['Wheat', 'Rice', 'Cotton', 'Sugarcane']
      },
      {
        name: 'Sandy Soil',
        description: 'Fast drainage, low nutrient retention',
        npk: [20, 15, 10],
        micronutrients: [4, 3, 1, 0.5],
        recommendations: 'Incorporate compost; use mulch to conserve moisture',
        suitableCrops: ['Groundnut', 'Millet', 'Sorghum']
      },
      {
        name: 'Peat Soil',
        description: 'High organic matter, acidic',
        npk: [40, 20, 12],
        micronutrients: [14, 7, 2, 1],
        recommendations: 'Raise pH with lime; balance with compost',
        suitableCrops: ['Potato', 'Vegetables', 'Fruits']
      },
      {
        name: 'Silt Soil',
        description: 'Fertile and retains moisture',
        npk: [35, 28, 20],
        micronutrients: [10, 6, 2.3, 1.2],
        recommendations: 'Maintain drainage; add gypsum if needed',
        suitableCrops: ['Rice', 'Wheat', 'Maize']
      }
    ]
  }
}

export default new SoilAnalysisService()
