import axios from 'axios';
import WeatherData from '../models/WeatherData.js';

const WEATHER_API_KEY = process.env.OPENWEATHER_API_KEY
const WEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5'

class WeatherService {
  constructor() {
    this.cache = new Map()
    this.CACHE_DURATION = 10 * 60 * 1000 // 10 minutes
  }

  async getCurrentWeather(location) {
    const cacheKey = `current_${location}`
    const cached = this.cache.get(cacheKey)
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data
    }

    try {
      const response = await axios.get(`${WEATHER_BASE_URL}/weather`, {
        params: {
          q: location,
          appid: WEATHER_API_KEY,
          units: 'metric'
        }
      })

      const weatherData = this.formatCurrentWeather(response.data)
      
      // Cache the result
      this.cache.set(cacheKey, {
        data: weatherData,
        timestamp: Date.now()
      })

      return weatherData
    } catch (error) {
      console.error('Weather API error:', error)
      throw new Error('Failed to fetch weather data')
    }
  }

  async getForecast(location, days = 7) {
    const cacheKey = `forecast_${location}_${days}`
    const cached = this.cache.get(cacheKey)
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data
    }

    try {
      const response = await axios.get(`${WEATHER_BASE_URL}/forecast`, {
        params: {
          q: location,
          appid: WEATHER_API_KEY,
          units: 'metric',
          cnt: days * 8 // 8 forecasts per day (3-hour intervals)
        }
      })

      const forecastData = this.formatForecast(response.data, days)
      
      // Cache the result
      this.cache.set(cacheKey, {
        data: forecastData,
        timestamp: Date.now()
      })

      return forecastData
    } catch (error) {
      console.error('Forecast API error:', error)
      throw new Error('Failed to fetch forecast data')
    }
  }

  async getHistoricalWeather(location, startDate, endDate) {
    // OpenWeatherMap historical data requires paid subscription
    // For now, return simulated historical data based on patterns
    try {
      const current = await this.getCurrentWeather(location)
      const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24))
      
      const historical = []
      for (let i = 0; i < days; i++) {
        const date = new Date(startDate)
        date.setDate(date.getDate() + i)
        
        // Simulate historical data based on current patterns
        historical.push({
          date: date.toISOString().split('T')[0],
          temperature: current.current.temperature + (Math.random() - 0.5) * 10,
          humidity: current.current.humidity + (Math.random() - 0.5) * 20,
          rainfall: Math.random() * 15,
          condition: this.getRandomWeatherCondition()
        })
      }

      return historical
    } catch (error) {
      console.error('Historical weather error:', error)
      throw new Error('Failed to fetch historical weather data')
    }
  }

  formatCurrentWeather(data) {
    return {
      location: data.name,
      country: data.sys.country,
      current: {
        temperature: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        condition: data.weather[0].description,
        humidity: data.main.humidity,
        pressure: data.main.pressure,
        windSpeed: data.wind.speed,
        windDirection: data.wind.deg,
        visibility: data.visibility / 1000, // Convert to km
        uvIndex: data.uvi || 0
      },
      coordinates: {
        lat: data.coord.lat,
        lon: data.coord.lon
      },
      lastUpdated: new Date().toISOString()
    }
  }

  formatForecast(data, days) {
    const dailyForecasts = []
    const processedDates = new Set()

    // Process forecast data into daily summaries
    data.list.forEach(item => {
      const date = new Date(item.dt * 1000).toISOString().split('T')[0]
      
      if (!processedDates.has(date) && dailyForecasts.length < days) {
        processedDates.add(date)
        
        // Get min/max temp for the day
        const dayData = data.list.filter(d => {
          const formattedDate = new Date(item.dt * 1000)
          .toISOString()
          .split('T')[0]
          return d === date
        })

        const temps = dayData.map(d => d.main.temp)
        const minTemp = Math.round(Math.min(...temps))
        const maxTemp = Math.round(Math.max(...temps))
        const avgTemp = Math.round(temps.reduce((a, b) => a + b, 0) / temps.length)

        // Get most common weather condition
        const conditions = dayData.map(d => d.weather[0].main)
        const mainCondition = this.getMostCommon(conditions)

        // Calculate total rainfall for the day
        const rainfall = dayData.reduce((sum, d) => sum + (d.rain?.['3h'] || 0), 0)

        dailyForecasts.push({
          date,
          temperature: {
            min: minTemp,
            max: maxTemp,
            avg: avgTemp
          },
          condition: mainCondition,
          rainfall: Math.round(rainfall * 100) / 100, // Convert to mm
          humidity: Math.round(dayData[0].main.humidity),
          windSpeed: dayData[0].wind.speed
        })
      }
    })

    return {
      location: data.city.name,
      country: data.city.country,
      forecast: dailyForecasts,
      lastUpdated: new Date().toISOString()
    }
  }

  generateWeatherAlerts(weather, cropType, farmOperation) {
    const alerts = []
    
    // Temperature alerts
    if (weather.current.temperature > 35) {
      alerts.push({
        type: 'temperature',
        severity: 'high',
        title: 'High Temperature Alert',
        message: `High temperature of ${weather.current.temperature}°C detected. Increase irrigation frequency and provide shade to sensitive crops.`,
        time: 'Current',
        icon: '🌡️'
      })
    }

    // Rainfall alerts
    if (weather.current.rainfall > 10) {
      alerts.push({
        type: 'rainfall',
        severity: 'high',
        title: 'Heavy Rainfall Expected',
        message: `High rainfall expected in the next 48 hours. Postpone spraying and harvesting operations.`,
        time: 'Next 48 hours',
        icon: '🌧️'
      })
    }

    // Wind alerts
    if (weather.current.windSpeed > 15) {
      alerts.push({
        type: 'wind',
        severity: 'medium',
        title: 'High Wind Speed',
        message: `High wind speed of ${weather.current.windSpeed} m/s detected. Avoid pesticide spraying to prevent drift.`,
        time: 'Current',
        icon: '💨'
      })
    }

    // Humidity alerts
    if (weather.current.humidity > 80) {
      alerts.push({
        type: 'humidity',
        severity: 'medium',
        title: 'High Humidity Alert',
        message: `High humidity may increase fungal disease risk. Monitor crops closely.`,
        time: 'Next 24 hours',
        icon: '💧'
      })
    }

    // Crop-specific alerts
    if (cropType) {
      const cropAlerts = this.generateCropSpecificAlerts(weather, cropType)
      alerts.push(...cropAlerts)
    }

    // Operation-specific alerts
    if (farmOperation) {
      const operationAlerts = this.generateOperationSpecificAlerts(weather, farmOperation)
      alerts.push(...operationAlerts)
    }

    return alerts
  }

  generateCropSpecificAlerts(weather, cropType) {
    const alerts = []
    
    switch (cropType.toLowerCase()) {
      case 'rice':
        if (weather.current.temperature > 32 && weather.current.humidity > 70) {
          alerts.push({
            type: 'crop_specific',
            severity: 'high',
            title: 'Blast Disease Risk',
            message: 'High temperature and humidity increase blast disease risk in rice. Apply fungicide preventively.',
            time: 'Next 3-5 days',
            icon: '🌾'
          })
        }
        break
        
      case 'wheat':
        if (weather.current.rainfall > 5) {
          alerts.push({
            type: 'crop_specific',
            severity: 'medium',
            title: 'Rust Disease Risk',
            message: 'High rainfall increases rust disease risk in wheat. Monitor for orange-brown pustules.',
            time: 'Next 7-10 days',
            icon: '🌾'
          })
        }
        break
        
      case 'maize':
        if (weather.current.temperature > 30) {
          alerts.push({
            type: 'crop_specific',
            severity: 'high',
            title: 'Fall Armyworm Risk',
            message: 'High temperatures increase fall armyworm activity. Install pheromone traps and monitor egg masses.',
            time: 'Current',
            icon: '🐛'
          })
        }
        break
        
      case 'tomato':
        if (weather.current.humidity > 75) {
          alerts.push({
            type: 'crop_specific',
            severity: 'high',
            title: 'Blight Risk',
            message: 'High humidity increases blight risk in tomatoes. Ensure good air circulation and avoid overhead irrigation.',
            time: 'Next 5-7 days',
            icon: '🌾'
          })
        }
        break
    }
    
    return alerts
  }

  generateOperationSpecificAlerts(weather, farmOperation) {
    const alerts = []
    
    switch (farmOperation.toLowerCase()) {
      case 'irrigation':
        if (weather.current.rainfall > 5) {
          alerts.push({
            type: 'operation_specific',
            severity: 'medium',
            title: 'Irrigation Advisory',
            message: 'Rainfall expected. Reduce irrigation by 50% for next 3 days.',
            time: 'Current',
            icon: '💧'
          })
        }
        if (weather.current.temperature > 35) {
          alerts.push({
            type: 'operation_specific',
            severity: 'high',
            title: 'Irrigation Advisory',
            message: 'High temperature detected. Increase irrigation frequency by 30%.',
            time: 'Current',
            icon: '💧'
          })
        }
        break
        
      case 'spraying':
        if (weather.current.windSpeed > 10) {
          alerts.push({
            type: 'operation_specific',
            severity: 'high',
            title: 'Spraying Advisory',
            message: 'High wind speed detected. Avoid pesticide spraying to prevent drift.',
            time: 'Current',
            icon: '🚫'
          })
        }
        if (weather.current.temperature > 30) {
          alerts.push({
            type: 'operation_specific',
            severity: 'medium',
            title: 'Spraying Advisory',
            message: 'High temperature detected. Spray during early morning or late evening.',
            time: 'Current',
            icon: '⏰'
          })
        }
        break
        
      case 'harvesting':
        if (weather.current.rainfall > 10) {
          alerts.push({
            type: 'operation_specific',
            severity: 'high',
            title: 'Harvesting Advisory',
            message: 'Heavy rainfall expected. Postpone harvesting until conditions improve.',
            time: 'Current',
            icon: '🌧️'
          })
        }
        break
    }
    
    return alerts
  }

  generateFarmingRecommendations(weather, cropType, farmOperation) {
    const recommendations = []
    
    // General recommendations
    recommendations.push('Check soil moisture before irrigation activities.')
    recommendations.push('Monitor weather updates every 3 hours for changes.')
    
    // Crop-specific recommendations
    if (cropType) {
      recommendations.push(...this.generateCropRecommendations(weather, cropType))
    }
    
    // Operation-specific recommendations
    if (farmOperation) {
      recommendations.push(...this.generateOperationRecommendations(weather, farmOperation))
    }
    
    return recommendations
  }

  generateCropRecommendations(weather, cropType) {
    const recommendations = []
    
    switch (cropType.toLowerCase()) {
      case 'rice':
        recommendations.push('Maintain water level of 2-3 cm in paddy fields.')
        recommendations.push('Monitor for blast disease in humid conditions.')
        recommendations.push('Apply nitrogen fertilizer at tillering stage.')
        break
        
      case 'wheat':
        recommendations.push('Apply nitrogen fertilizer at tillering stage.')
        recommendations.push('Monitor for rust diseases in cool, humid weather.')
        recommendations.push('Ensure proper drainage to prevent waterlogging.')
        break
        
      case 'maize':
        recommendations.push('Ensure adequate moisture during tasseling stage.')
        recommendations.push('Watch for fall armyworm in warm, humid conditions.')
        recommendations.push('Apply side-dressing of nitrogen at V6 stage.')
        break
        
      case 'cotton':
        recommendations.push('Avoid irrigation during flowering stage.')
        recommendations.push('Monitor for bollworm infestation.')
        recommendations.push('Apply potassium-rich fertilizer during boll development.')
        break
        
      case 'tomato':
        recommendations.push('Provide support for plants to prevent lodging.')
        recommendations.push('Monitor for early and late blight.')
        recommendations.push('Maintain consistent soil moisture.')
        break
    }
    
    return recommendations
  }

  generateOperationRecommendations(weather, farmOperation) {
    const recommendations = []
    
    switch (farmOperation.toLowerCase()) {
      case 'irrigation':
        recommendations.push('Irrigate early morning or late evening for better absorption.')
        recommendations.push('Use drip irrigation for 30-40% water savings.')
        recommendations.push('Apply mulch to reduce evaporation by 20-30%.')
        break
        
      case 'spraying':
        recommendations.push('Spray during calm wind conditions (less than 10 km/h).')
        recommendations.push('Avoid spraying during high temperatures.')
        recommendations.push('Use appropriate nozzle size for better coverage.')
        break
        
      case 'harvesting':
        recommendations.push('Harvest during dry weather for better quality.')
        recommendations.push('Plan harvesting based on weather forecast.')
        recommendations.push('Handle harvested produce carefully to prevent damage.')
        break
        
      case 'sowing':
        recommendations.push('Sow after first rains for better germination.')
        recommendations.push('Consider soil temperature before sowing.')
        recommendations.push('Use certified seeds for better germination rates.')
        break
        
      case 'fertilizer':
        recommendations.push('Apply fertilizers before expected rainfall for better absorption.')
        recommendations.push('Consider split application for better nutrient use efficiency.')
        recommendations.push('Use soil test results for precise application.')
        break
    }
    
    return recommendations
  }

  getRandomWeatherCondition() {
    const conditions = ['Clear', 'Partly Cloudy', 'Cloudy', 'Light Rain', 'Heavy Rain', 'Thunderstorm']
    return conditions[Math.floor(Math.random() * conditions.length)]
  }

  getMostCommon(array) {
    const frequency = {}
    let maxCount = 0
    let mostCommon = null

    array.forEach(item => {
      frequency[item] = (frequency[item] || 0) + 1
      if (frequency[item] > maxCount) {
        maxCount = frequency[item]
        mostCommon = item
      }
    })

    return mostCommon
  }
}

export default new WeatherService()
