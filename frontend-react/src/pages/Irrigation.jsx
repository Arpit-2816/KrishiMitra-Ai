import React, { useState, useEffect } from 'react'

const Irrigation = () => {
  const [formData, setFormData] = useState({
    cropType: '',
    soilType: '',
    farmSize: '',
    weather: 'normal',
    waterSource: 'well'
  })
  const [recommendations, setRecommendations] = useState([])
  const [schedule, setSchedule] = useState([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [errors, setErrors] = useState({})

  const cropWaterNeeds = {
    rice: {
      daily: 6,
      weekly: 42,
      growth: 'High water requirement, especially during vegetative and flowering stages',
      bestTime: 'Early morning (5-7 AM)'
    },
    wheat: {
      daily: 4,
      weekly: 28,
      growth: 'Moderate water requirement, critical during tillering and grain filling',
      bestTime: 'Early morning (6-8 AM)'
    },
    maize: {
      daily: 5,
      weekly: 35,
      growth: 'High water requirement during tasseling and silking stages',
      bestTime: 'Early morning (5-7 AM)'
    },
    cotton: {
      daily: 5,
      weekly: 35,
      growth: 'Deep-rooted, requires less frequent but deep watering',
      bestTime: 'Early morning (6-8 AM)'
    },
    tomato: {
      daily: 3,
      weekly: 21,
      growth: 'Consistent moisture needed, avoid water stress',
      bestTime: 'Early morning (6-8 AM)'
    }
  }

  const soilWaterRetention = {
    clay: { factor: 1.3, desc: 'High water retention, longer intervals' },
    loam: { factor: 1.0, desc: 'Balanced drainage and retention' },
    sandy: { factor: 0.7, desc: 'Low water retention, frequent watering needed' },
    silt: { factor: 1.1, desc: 'Good retention, moderate drainage' }
  }

  const weatherAdjustments = {
    hot: { factor: 1.3, note: 'Increase water by 30% due to high evaporation' },
    normal: { factor: 1.0, note: 'Normal watering schedule' },
    rainy: { factor: 0.5, note: 'Reduce watering by 50%, monitor soil moisture' },
    humid: { factor: 0.8, note: 'Reduce watering by 20% due to lower evaporation' }
  }

  useEffect(() => {
    // Initialize with default recommendations
    setRecommendations([
      'Select your crop type and soil conditions to get personalized irrigation advice',
      'Check soil moisture before watering to avoid overwatering',
      'Water early morning or late evening for better absorption'
    ])
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))

    // Clear errors
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.cropType) {
      newErrors.cropType = 'Please select crop type'
    }
    if (!formData.soilType) {
      newErrors.soilType = 'Please select soil type'
    }
    if (!formData.farmSize) {
      newErrors.farmSize = 'Please enter farm size'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const generateSchedule = (crop, soil, size, weather) => {
    const cropData = cropWaterNeeds[crop] || cropWaterNeeds.rice
    const soilData = soilWaterRetention[soil] || soilWaterRetention.loam
    const weatherData = weatherAdjustments[weather] || weatherAdjustments.normal

    const farmSize = parseFloat(size)
    const dailyWater = cropData.daily * soilData.factor * weatherData.factor * farmSize
    const weeklyWater = cropData.weekly * soilData.factor * weatherData.factor * farmSize

    // Generate weekly schedule
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    const schedule = days.map((day, index) => ({
      day,
      time: cropData.bestTime,
      duration: Math.round(dailyWater * 10), // Convert to minutes
      amount: Math.round(dailyWater * 100) / 100, // Round to 2 decimal places
      notes: index % 2 === 0 ? 'Check soil moisture before watering' : 'Monitor for water stress'
    }))

    return {
      schedule,
      dailyWater: Math.round(dailyWater * 100) / 100,
      weeklyWater: Math.round(weeklyWater * 100) / 100,
      bestTime: cropData.bestTime,
      growthInfo: cropData.growth
    }
  }

  const handleAnalyze = () => {
    if (!validateForm()) {
      return
    }

    setIsAnalyzing(true)

    // Simulate analysis
    setTimeout(() => {
      const scheduleData = generateSchedule(
        formData.cropType,
        formData.soilType,
        formData.farmSize,
        formData.weather
      )

      setSchedule(scheduleData.schedule)

      // Generate recommendations
      const recs = [
        `Daily water requirement: ${scheduleData.dailyWater} liters for ${formData.farmSize} hectares`,
        `Weekly water requirement: ${scheduleData.weeklyWater} liters`,
        `Best watering time: ${scheduleData.bestTime}`,
        `${weatherAdjustments[formData.weather].note}`,
        `${soilWaterRetention[formData.soilType].desc}`,
        'Install drip irrigation for 30-40% water savings',
        'Use mulching to reduce evaporation by 20-30%',
        'Monitor soil moisture at 15cm depth before watering',
        'Adjust schedule based on rainfall and temperature'
      ]

      setRecommendations(recs)
      setIsAnalyzing(false)
    }, 2000)
  }

  const handleReset = () => {
    setFormData({
      cropType: '',
      soilType: '',
      farmSize: '',
      weather: 'normal',
      waterSource: 'well'
    })
    setSchedule([])
    setRecommendations([
      'Select your crop type and soil conditions to get personalized irrigation advice',
      'Check soil moisture before watering to avoid overwatering',
      'Water early morning or late evening for better absorption'
    ])
    setErrors({})
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            💧 Smart Irrigation Advice
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            AI-powered irrigation scheduling based on crop type, soil conditions, and weather patterns
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Input Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Farm Details</h3>
              
              {/* Crop Type */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Crop Type *
                </label>
                <select
                  name="cropType"
                  value={formData.cropType}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors.cropType ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select crop</option>
                  <option value="rice">Rice</option>
                  <option value="wheat">Wheat</option>
                  <option value="maize">Maize</option>
                  <option value="cotton">Cotton</option>
                  <option value="tomato">Tomato</option>
                  <option value="potato">Potato</option>
                </select>
                {errors.cropType && (
                  <p className="mt-2 text-sm text-red-600">{errors.cropType}</p>
                )}
              </div>

              {/* Soil Type */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Soil Type *
                </label>
                <select
                  name="soilType"
                  value={formData.soilType}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors.soilType ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select soil type</option>
                  <option value="clay">Clay</option>
                  <option value="loam">Loam</option>
                  <option value="sandy">Sandy</option>
                  <option value="silt">Silt</option>
                </select>
                {errors.soilType && (
                  <p className="mt-2 text-sm text-red-600">{errors.soilType}</p>
                )}
              </div>

              {/* Farm Size */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Farm Size (hectares) *
                </label>
                <input
                  type="number"
                  name="farmSize"
                  value={formData.farmSize}
                  onChange={handleInputChange}
                  placeholder="e.g., 2.5"
                  step="0.1"
                  min="0.1"
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors.farmSize ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.farmSize && (
                  <p className="mt-2 text-sm text-red-600">{errors.farmSize}</p>
                )}
              </div>

              {/* Weather */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Weather
                </label>
                <select
                  name="weather"
                  value={formData.weather}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="normal">Normal</option>
                  <option value="hot">Hot & Dry</option>
                  <option value="rainy">Rainy</option>
                  <option value="humid">Humid</option>
                </select>
              </div>

              {/* Water Source */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Water Source
                </label>
                <select
                  name="waterSource"
                  value={formData.waterSource}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="well">Well</option>
                  <option value="canal">Canal</option>
                  <option value="river">River</option>
                  <option value="borewell">Borewell</option>
                  <option value="rainwater">Rainwater Harvesting</option>
                </select>
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isAnalyzing ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Analyzing...
                    </>
                  ) : (
                    '💧 Generate Schedule'
                  )}
                </button>
                <button
                  onClick={handleReset}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-lg transition-all"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-blue-50 rounded-xl shadow-lg p-6 mt-6">
              <h3 className="text-xl font-bold text-blue-700 mb-4">Quick Tips</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">💡</span>
                  <div className="text-gray-700">Check soil moisture at 15cm depth before watering</div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">💡</span>
                  <div className="text-gray-700">Water early morning for better absorption</div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">💡</span>
                  <div className="text-gray-700">Use drip irrigation for 30-40% water savings</div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">💡</span>
                  <div className="text-gray-700">Apply mulch to reduce evaporation by 20-30%</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Results */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Irrigation Schedule & Recommendations</h3>
              
              {schedule.length > 0 ? (
                <>
                  {/* Weekly Schedule */}
                  <div className="mb-8">
                    <h4 className="text-xl font-bold text-gray-900 mb-4">Weekly Irrigation Schedule</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {schedule.map((day, index) => (
                        <div key={index} className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                          <div className="font-bold text-blue-700 mb-2">{day.day}</div>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Time:</span>
                              <span className="font-medium">{day.time}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Duration:</span>
                              <span className="font-medium">{day.duration} min</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Amount:</span>
                              <span className="font-medium">{day.amount} L</span>
                            </div>
                          </div>
                          <div className="text-xs text-gray-600 mt-2">
                            {day.notes}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div>
                    <h4 className="text-xl font-bold text-gray-900 mb-4">Irrigation Recommendations</h4>
                    <div className="space-y-3">
                      {recommendations.map((rec, index) => (
                        <div key={index} className="flex items-start gap-3 bg-gray-50 rounded-lg p-4">
                          <span className="text-blue-600 mt-1">💧</span>
                          <div className="text-gray-700">{rec}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4 opacity-50">💧</div>
                  <div className="text-xl font-semibold text-gray-900 mb-2">No Schedule Generated</div>
                  <div className="text-gray-600">Enter your farm details and click "Generate Schedule"</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Irrigation
