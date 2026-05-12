import React, { useState, useEffect } from 'react'

const WeatherForecast = () => {
  const [location, setLocation] = useState({
    name: 'Baripada, Odisha',
    coords: '21.93°N, 86.73°E'
  })
  const [cropType, setCropType] = useState('rice')
  const [farmOperation, setFarmOperation] = useState('irrigation')
  const [weatherData, setWeatherData] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [searchInput, setSearchInput] = useState('')

  const weatherIcons = {
    clear: '☀️',
    clouds: '☁️',
    rain: '🌧️',
    thunderstorm: '⛈️',
    drizzle: '🌦️',
    snow: '❄️',
    mist: '🌫️',
    fog: '🌫️'
  }

  const getWeatherIcon = (condition) => {
    const lower = condition.toLowerCase()
    if (lower.includes('clear') || lower.includes('sunny')) return weatherIcons.clear
    if (lower.includes('cloud')) return weatherIcons.clouds
    if (lower.includes('rain')) return weatherIcons.rain
    if (lower.includes('thunder')) return weatherIcons.thunderstorm
    if (lower.includes('drizzle')) return weatherIcons.drizzle
    if (lower.includes('snow')) return weatherIcons.snow
    if (lower.includes('mist') || lower.includes('fog')) return weatherIcons.mist
    return '🌤️'
  }

  const generateMockWeatherData = () => {
    const conditions = ['Clear', 'Partly Cloudy', 'Cloudy', 'Light Rain', 'Heavy Rain', 'Thunderstorm']
    const currentTemp = 25 + Math.floor(Math.random() * 10)
    
    return {
      current: {
        temp: currentTemp,
        feelsLike: currentTemp + Math.floor(Math.random() * 3),
        condition: conditions[Math.floor(Math.random() * conditions.length)],
        windSpeed: (5 + Math.random() * 15).toFixed(1),
        humidity: (50 + Math.floor(Math.random() * 40)),
        rainfall: Math.floor(Math.random() * 20)
      },
      forecast: Array.from({length: 7}, (_, i) => ({
        day: ['Today', 'Tomorrow', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
        temp: 22 + Math.floor(Math.random() * 12),
        condition: conditions[Math.floor(Math.random() * conditions.length)],
        rainfall: Math.floor(Math.random() * 30)
      })),
      hourly: Array.from({length: 12}, (_, i) => ({
        time: `${(8 + i) % 24}:00`,
        temp: 20 + Math.floor(Math.random() * 15),
        condition: conditions[Math.floor(Math.random() * 3)],
        rainfall: Math.floor(Math.random() * 15)
      }))
    }
  }

  const generateAlerts = (weather, operation) => {
    const alerts = []
    
    if (weather.current.rainfall > 10) {
      alerts.push({
        icon: '🌧️',
        text: 'Heavy rainfall expected. Postpone spraying and harvesting operations.',
        time: 'Next 6 hours'
      })
    }
    
    if (weather.current.windSpeed > 15) {
      alerts.push({
        icon: '💨',
        text: 'High wind speed detected. Avoid pesticide spraying to prevent drift.',
        time: 'Current'
      })
    }
    
    if (weather.current.temp > 35) {
      alerts.push({
        icon: '🌡️',
        text: 'High temperature alert. Increase irrigation frequency.',
        time: 'Today'
      })
    }
    
    if (weather.current.humidity > 80) {
      alerts.push({
        icon: '💧',
        text: 'High humidity may increase fungal disease risk. Monitor crops closely.',
        time: 'Next 24 hours'
      })
    }

    if (alerts.length === 0) {
      alerts.push({
        icon: '✅',
        text: 'Weather conditions are favorable for farming operations.',
        time: 'Current'
      })
    }
    
    return alerts
  }

  const generateRecommendations = (weather, crop, operation) => {
    const reco = []
    
    if (weather.current.rainfall < 5 && operation === 'irrigation') {
      reco.push('Ideal conditions for irrigation. Water early morning or evening.')
    }
    
    if (weather.current.windSpeed < 10 && operation === 'spraying') {
      reco.push('Perfect conditions for pesticide application. Wind speed is optimal.')
    }
    
    if (weather.current.condition.includes('Clear') && operation === 'harvesting') {
      reco.push('Excellent weather for harvesting. Proceed with operations.')
    }
    
    if (weather.current.temp < 30 && weather.current.humidity < 70) {
      reco.push('Good conditions for field work. Proceed with scheduled tasks.')
    }
    
    reco.push('Check soil moisture before irrigation.')
    reco.push('Monitor weather updates every 3 hours for changes.')
    
    return reco
  }

  const fetchWeatherData = () => {
    setIsLoading(true)
    
    // Simulate API call
    setTimeout(() => {
      const weather = generateMockWeatherData()
      setWeatherData(weather)
      setIsLoading(false)
    }, 1500)
  }

  useEffect(() => {
    // Initialize with default location
    fetchWeatherData()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🌤️ Agricultural Weather Forecast
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Real-time weather updates & farming recommendations • 7-day forecast with hourly breakdown
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Location Input */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Location Settings</h3>
              
              {/* Current Location Display */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">📍</div>
                  <div className="flex-1">
                    <div className="font-semibold text-blue-700">{location.name}</div>
                    <div className="text-sm text-blue-600">{location.coords}</div>
                  </div>
                </div>
              </div>

              {/* Search Location */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Location
                </label>
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Enter city or village name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Crop Type */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Crop Type
                </label>
                <select
                  value={cropType}
                  onChange={(e) => setCropType(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="rice">Rice</option>
                  <option value="wheat">Wheat</option>
                  <option value="maize">Maize</option>
                  <option value="cotton">Cotton</option>
                  <option value="sugarcane">Sugarcane</option>
                  <option value="vegetables">Vegetables</option>
                </select>
              </div>

              {/* Farm Operation */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Farm Operation
                </label>
                <select
                  value={farmOperation}
                  onChange={(e) => setFarmOperation(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="irrigation">Irrigation</option>
                  <option value="spraying">Pesticide Spraying</option>
                  <option value="harvesting">Harvesting</option>
                  <option value="sowing">Sowing</option>
                  <option value="fertilizer">Fertilizer Application</option>
                </select>
              </div>

              {/* Fetch Weather Button */}
              <button
                onClick={fetchWeatherData}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Loading...
                  </>
                ) : (
                  '🌦️ Get Weather Forecast'
                )}
              </button>
            </div>

            {/* Weather Stats */}
            <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Weather Stats</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {weatherData ? Math.round(weatherData.forecast.reduce((sum, d) => sum + d.temp, 0) / weatherData.forecast.length) : '—'}
                  </div>
                  <div className="text-sm text-gray-600">Avg Temp</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {weatherData ? weatherData.forecast.reduce((sum, d) => sum + d.rainfall, 0) : '—'}
                  </div>
                  <div className="text-sm text-gray-600">Total Rain</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Weather Display */}
          <div className="lg:col-span-2">
            {weatherData ? (
              <div className="space-y-6">
                {/* Current Weather */}
                <div className="bg-white rounded-xl shadow-lg p-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                    <div className="flex items-center space-x-4">
                      <div className="text-6xl">
                        {getWeatherIcon(weatherData.current.condition)}
                      </div>
                      <div>
                        <div className="text-5xl font-bold text-gray-900">
                          {weatherData.current.temp}°
                        </div>
                        <div className="text-gray-600">
                          Feels like {weatherData.current.feelsLike}°
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-xl mb-2">💨</div>
                        <div className="font-semibold">{weatherData.current.windSpeed}</div>
                        <div className="text-sm text-gray-600">Wind Speed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl mb-2">💧</div>
                        <div className="font-semibold">{weatherData.current.humidity}%</div>
                        <div className="text-sm text-gray-600">Humidity</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl mb-2">🌧️</div>
                        <div className="font-semibold">{weatherData.current.rainfall} mm</div>
                        <div className="text-sm text-gray-600">Rainfall</div>
                      </div>
                    </div>
                  </div>
                  <div className="text-2xl font-semibold text-gray-900 mb-2">
                    {weatherData.current.condition}
                  </div>
                </div>

                {/* Farm Alerts */}
                <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="text-xl">⚠️</span>
                    <h3 className="text-xl font-bold text-orange-700">Farm Alerts</h3>
                  </div>
                  <div className="space-y-3">
                    {generateAlerts(weatherData, farmOperation).map((alert, index) => (
                      <div key={index} className="flex items-start space-x-3 bg-white rounded-lg p-4">
                        <div className="text-xl">{alert.icon}</div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{alert.text}</div>
                          <div className="text-sm text-gray-600">{alert.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 7-Day Forecast */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">7-Day Forecast</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                    {weatherData.forecast.map((day, index) => (
                      <div key={index} className="bg-gray-50 rounded-lg p-4 text-center hover:bg-gray-100 transition-colors cursor-pointer">
                        <div className="text-sm font-medium text-gray-600 mb-2">{day.day}</div>
                        <div className="text-2xl mb-2">{getWeatherIcon(day.condition)}</div>
                        <div className="font-bold text-gray-900 mb-1">{day.temp}°C</div>
                        <div className="text-sm text-gray-600">{day.condition}</div>
                        {day.rainfall > 0 && (
                          <div className="text-xs text-blue-600 mt-1">🌧️ {day.rainfall}mm</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hourly Forecast */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Today's Hourly Forecast</h3>
                  <div className="overflow-x-auto">
                    <div className="flex space-x-4 pb-4">
                      {weatherData.hourly.map((hour, index) => (
                        <div key={index} className="flex-shrink-0 bg-gray-50 rounded-lg p-4 text-center hover:bg-gray-100 transition-colors cursor-pointer">
                          <div className="text-sm font-medium text-gray-600 mb-2">{hour.time}</div>
                          <div className="text-xl mb-2">{getWeatherIcon(hour.condition)}</div>
                          <div className="font-bold text-gray-900">{hour.temp}°</div>
                          {hour.rainfall > 0 && (
                            <div className="text-xs text-blue-600 mt-1">{hour.rainfall}mm</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Recommendations */}
                <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="text-xl">🌾</span>
                    <h3 className="text-xl font-bold text-green-700">Farming Recommendations</h3>
                  </div>
                  <div className="space-y-2">
                    {generateRecommendations(weatherData, cropType, farmOperation).map((rec, index) => (
                      <div key={index} className="flex items-start space-x-2">
                        <span className="text-green-600 mt-1">✓</span>
                        <div className="text-gray-900">{rec}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <div className="text-6xl mb-4">🌤️</div>
                <div className="text-xl font-semibold text-gray-900 mb-2">No Weather Data</div>
                <div className="text-gray-600">Enter location and get forecast</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default WeatherForecast
