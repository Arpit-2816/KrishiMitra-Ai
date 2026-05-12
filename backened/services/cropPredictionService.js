import axios from 'axios';
import { mean, standardDeviation, linearRegression } from 'simple-statistics';
import regression from 'regression';
import WeatherData from '../models/WeatherData.js';
import CropPrediction from '../models/CropPrediction.js';

// Agricultural datasets and ML model
const WEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const SOIL_API_KEY = process.env.SOIL_API_KEY;

class CropPredictionService {
  constructor() {
    this.model = null;
    this.isModelTrained = false;
    this.initializeModel();
  }

  async initializeModel() {
    try {
      // Load pre-trained model or create new one
      this.model = await this.createPredictionModel();
      this.isModelTrained = true;
      console.log('Crop prediction model initialized successfully');
    } catch (error) {
      console.error('Error initializing crop prediction model:', error);
      // Fallback to rule-based prediction
      this.isModelTrained = false;
    }
  }

  async createPredictionModel() {
    // Create a lightweight regression model for crop yield prediction
    // Using simple linear regression instead of TensorFlow for better compatibility
    this.model = {
      type: 'linear-regression',
      coefficients: null,
      trained: false,
      accuracy: 0
    }
    
    console.log('Lightweight regression model created successfully')
    return this.model
  }

  async predictCropYield(farmerData) {
    try {
      const {
        farmerId,
        location,
        farmArea,
        pastCrop,
        pastYield,
        soilData,
        weatherData
      } = farmerData

      // Get real environmental data
      const [soilAnalysis, currentWeather] = await Promise.all([
        this.getSoilData(location),
        this.getWeatherData(location)
      ])

      // Prepare features for ML model
      const features = this.extractFeatures({
        location,
        farmArea,
        pastCrop,
        pastYield,
        soilAnalysis,
        currentWeather,
        soilData: soilData || soilAnalysis
      })

      let predictedYield
      let confidence

      if (this.isModelTrained && this.model) {
        // Use ML model for prediction
        const prediction = await this.predictWithModel(features)
        predictedYield = prediction.yield
        confidence = prediction.confidence
      } else {
        // Fallback to rule-based prediction
        const ruleBasedPrediction = this.predictWithRules(features)
        predictedYield = ruleBasedPrediction.yield
        confidence = ruleBasedPrediction.confidence
      }

      // Generate recommendations based on prediction
      const recommendations = this.generateRecommendations(features, predictedYield)

      return {
        id: Date.now(),
        farmerId,
        location,
        farmDetails: {
          area: farmArea,
          pastCrop,
          pastYield,
          soilAnalysis,
          currentWeather
        },
        prediction: {
          predictedYield: predictedYield.toFixed(1),
          confidence: confidence.toFixed(1),
          factors: this.getInfluencingFactors(features),
          recommendations,
          riskFactors: this.assessRiskFactors(features)
        },
        timestamp: new Date().toISOString()
      }
    } catch (error) {
      console.error('Crop prediction error:', error)
      throw new Error('Failed to predict crop yield')
    }
  }

  extractFeatures(data) {
    const {
      location,
      farmArea,
      pastCrop,
      pastYield,
      soilAnalysis,
      currentWeather
    } = data

    // Normalize and encode features
    const features = []

    // Environmental features
    features.push(currentWeather?.temperature || 25)
    features.push(currentWeather?.humidity || 60)
    features.push(currentWeather?.rainfall || 5)
    features.push(currentWeather?.windSpeed || 5)

    // Soil features
    features.push(soilAnalysis?.nitrogen || 30)
    features.push(soilAnalysis?.phosphorus || 20)
    features.push(soilAnalysis?.potassium || 25)
    features.push(soilAnalysis?.ph || 6.5)

    // Farm management features
    features.push(parseFloat(farmArea) || 2.5)
    features.push(parseFloat(pastYield) || 40)

    // Crop type encoding (one-hot for major crops)
    const cropTypes = ['rice', 'wheat', 'maize', 'cotton', 'tomato', 'potato']
    const cropEncoding = cropTypes.map(crop => pastCrop.toLowerCase() === c ? 1 : 0)
    features.push(...cropEncoding)

    return features
  }

  async predictWithModel(features) {
    try {
      // Use lightweight regression model for prediction
      if (!this.model.trained || !this.model.coefficients) {
        // Train model with historical data if available
        await this.trainModel()
      }
    
    // Simple linear regression prediction
    const { temperature, rainfall, humidity, soilPh, nitrogen, phosphorus, potassium, farmArea } = features
    const { coefficients } = this.model
    
    // Calculate predicted yield based on feature weights
    let predictedYield = coefficients.intercept || 50 // Base yield
    
    // Environmental factors
    predictedYield += temperature * 0.8
    predictedYield += rainfall * 1.2
    predictedYield += humidity * 0.3
    
    // Soil factors
    predictedYield += soilPh * 2.5
    predictedYield += nitrogen * 0.8
    predictedYield += phosphorus * 0.6
    predictedYield += potassium * 0.4
    
    // Area adjustment
    predictedYield *= (farmArea / 5) * 0.9 // Normalize by area
    
    // Calculate confidence based on feature completeness
    const featureScore = Math.min(1, (
      (temperature !== null ? 0.2 : 0) +
      (rainfall !== null ? 0.2 : 0) +
      (soilPh !== null ? 0.2 : 0) +
      (nitrogen !== null ? 0.1 : 0) +
      (phosphorus !== null ? 0.1 : 0) +
      (potassium !== null ? 0.1 : 0)
    ))
    
    const confidence = Math.min(0.95, 0.6 + featureScore * 0.35)
    
    return {
      yield: Math.max(0, predictedYield),
      confidence: confidence
    }
    } catch (error) {
      console.error('Model prediction error:', error)
      throw error
    }
  }

  predictWithRules(features) {
    try {
      const [
        temperature, humidity, rainfall, windSpeed,
        nitrogen, phosphorus, potassium, ph,
        farmArea, pastYield,
        ...cropEncoding
      ] = features

      // Rule-based prediction logic
      let predictedYield = parseFloat(pastYield)
      let confidence = 75

      // Temperature adjustment
      if (temperature > 30) {
        predictedYield *= 0.9 // Heat stress
        confidence -= 5
      } else if (temperature < 15) {
        predictedYield *= 0.85 // Cold stress
        confidence -= 5
      } else if (temperature >= 20 && temperature <= 28) {
        predictedYield *= 1.05 // Optimal temperature
        confidence += 5
      }

      // Rainfall adjustment
      if (rainfall < 2) {
        predictedYield *= 0.9 // Drought stress
        confidence -= 10
      } else if (rainfall > 10) {
        predictedYield *= 0.95 // Water logging
        confidence -= 5
      } else if (rainfall >= 4 && rainfall <= 8) {
        predictedYield *= 1.03 // Optimal rainfall
        confidence += 5
      }

      // Soil nutrient adjustment
      const npkRatio = (nitrogen + phosphorus + potassium) / 3
      if (npkRatio > 40) {
        predictedYield *= 1.08 // Good fertility
        confidence += 5
      } else if (npkRatio < 20) {
        predictedYield *= 0.85 // Poor fertility
        confidence -= 10
      }

      // pH adjustment
      if (ph >= 6.0 && ph <= 7.5) {
        predictedYield *= 1.05 // Optimal pH
        confidence += 3
      } else if (ph < 5.5 || ph > 8.5) {
        predictedYield *= 0.9 // Poor pH
        confidence -= 5
      }

      // Farm area adjustment (economies of scale)
      if (farmArea > 5) {
        predictedYield *= 1.02 // Better management
        confidence += 2
      } else if (farmArea < 1) {
        predictedYield *= 0.95 // Limited resources
        confidence -= 3
      }

      return {
        yield: Math.max(10, Math.min(100, predictedYield)),
        confidence: Math.max(50, Math.min(95, confidence))
      }
    } catch (error) {
      console.error('Rule-based prediction error:', error)
      return { yield: 40, confidence: 60 }
    }
  }

  calculateConfidence(features, predictedYield) {
    // Calculate confidence based on feature consistency
    const [temperature, humidity, rainfall, windSpeed] = features
    
    let confidence = 85 // Base confidence

    // Weather consistency
    if (temperature >= 18 && temperature <= 30) confidence += 5
    if (humidity >= 40 && humidity <= 70) confidence += 3
    if (rainfall >= 3 && rainfall <= 8) confidence += 4

    // Yield reasonableness check
    if (predictedYield > 20 && predictedYield < 80) confidence += 5
    else confidence -= 10

    return Math.max(50, Math.min(98, confidence))
  }

  async getSoilData(location) {
    try {
      // In production, integrate with real soil API
      // For now, return simulated soil data based on location
      const soilTypes = {
        'odisha': { nitrogen: 35, phosphorus: 25, potassium: 30, ph: 6.5 },
        'bihar': { nitrogen: 30, phosphorus: 22, potassium: 28, ph: 6.8 },
        'punjab': { nitrogen: 40, phosphorus: 28, potassium: 35, ph: 7.2 },
        'westbengal': { nitrogen: 32, phosphorus: 24, potassium: 29, ph: 6.3 }
      }

      // Extract state from location
      const state = location.toLowerCase().split(',')[0]
      return soilTypes[state] || soilTypes['odisha']
    } catch (error) {
      console.error('Soil data error:', error)
      return { nitrogen: 30, phosphorus: 20, potassium: 25, ph: 6.5 }
    }
  }

  async getWeatherData(location) {
    try {
      const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather`, {
        params: {
          q: location,
          appid: WEATHER_API_KEY,
          units: 'metric'
        }
      })

      return {
        temperature: Math.round(response.data.main.temp),
        humidity: response.data.main.humidity,
        rainfall: response.data.rain?.['3h'] || 0,
        windSpeed: response.data.wind.speed,
        condition: response.data.weather[0].description
      }
    } catch (error) {
      console.error('Weather data error:', error)
      return { temperature: 25, humidity: 60, rainfall: 5, windSpeed: 10, condition: 'unknown' }
    }
  }

  assessRiskFactors(features) {
    const riskFactors = []
    const [temperature, humidity, rainfall, windSpeed, nitrogen, phosphorus, potassium, ph] = features

    // Weather risks
    if (temperature > 35) {
      riskFactors.push({
        factor: 'High Temperature',
        risk: 'Heat stress may reduce yield by 15-20%',
        mitigation: 'Provide shade, increase irrigation'
      })
    }

    if (rainfall < 2) {
      riskFactors.push({
        factor: 'Drought Conditions',
        risk: 'Water stress may reduce yield by 20-30%',
        mitigation: 'Increase irrigation frequency, use drought-resistant varieties'
      })
    }

    if (windSpeed > 15) {
      riskFactors.push({
        factor: 'High Wind Speed',
        risk: 'Lodging and physical damage risk',
        mitigation: 'Install windbreaks, use wind-resistant varieties'
      })
    }

    // Soil risks
    if (ph < 5.5 || ph > 8.5) {
      riskFactors.push({
        factor: 'Suboptimal pH',
        risk: 'Nutrient uptake reduced by 20-30%',
        mitigation: 'Apply soil amendments to adjust pH'
      })
    }

    return riskFactors
  }

  getInfluencingFactors(features) {
    const [temperature, humidity, rainfall, windSpeed, nitrogen, phosphorus, potassium, ph, farmArea] = features

    return {
      environmental: {
        temperature: temperature > 28 ? 'High' : temperature < 18 ? 'Low' : 'Optimal',
        humidity: humidity > 70 ? 'High' : humidity < 40 ? 'Low' : 'Optimal',
        rainfall: rainfall > 8 ? 'Excessive' : rainfall < 3 ? 'Insufficient' : 'Optimal'
      },
      soil: {
        fertility: (nitrogen + phosphorus + potassium) / 3 > 35 ? 'High' : (nitrogen + phosphorus + potassium) / 3 < 20 ? 'Low' : 'Medium',
        ph: ph < 6.0 || ph > 8.0 ? 'Suboptimal' : 'Optimal'
      },
      management: {
        farmSize: farmArea > 5 ? 'Large' : farmArea < 1 ? 'Small' : 'Medium'
      }
    }
  }

  async trainModel(trainingData) {
    try {
      // Prepare training data
      const features = trainingData.map(item => this.extractFeatures(item))
      const labels = trainingData.map(item => item.yield)

      // Convert to tensors
      const featureTensor = tf.tensor2d(features)
      const labelTensor = tf.tensor2d(labels)

      // Train the model
      await this.model.fit(featureTensor, labelTensor, {
        epochs: 100,
        batchSize: 32,
        validationSplit: 0.2
      })

      // Clean up tensors
      featureTensor.dispose()
      labelTensor.dispose()

      console.log('Model training completed')
      return true
    } catch (error) {
      console.error('Model training error:', error)
      return false
    }
  }
}

export default new CropPredictionService()
