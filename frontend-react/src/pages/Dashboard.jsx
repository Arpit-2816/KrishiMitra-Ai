import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'

const Dashboard = () => {
  const { user } = useAuth()
  const [weatherData, setWeatherData] = useState(null)
  const [marketData, setMarketData] = useState(null)
  const [recentActivities, setRecentActivities] = useState([])
  const [analyticsData, setAnalyticsData] = useState(null)

  useEffect(() => {
    // Load real dashboard data from API
    const loadDashboardData = async () => {
      try {
        // Fetch weather data
        const weatherResponse = await axios.get('/api/weather/forecast?location=Baripada,Odisha')
        if (weatherResponse.data.success) {
          setWeatherData(weatherResponse.data.data)
        }

        // Fetch market data
        const marketResponse = await axios.get('/api/market/prices?state=odisha&commodity=rice')
        if (marketResponse.data.success) {
          setMarketData(marketResponse.data.data)
        }

        // Fetch recent activities
        const activitiesResponse = await axios.get(`/api/analytics/dashboard/${user.id}`)
        if (activitiesResponse.data.success) {
          setRecentActivities(activitiesResponse.data.data.recentActivities)
          setAnalyticsData(activitiesResponse.data.data)
        }
      } catch (error) {
        console.error('Dashboard data loading error:', error)
      }
    }

    loadDashboardData()
  }, [])

  const quickActions = [
    {
      title: 'Crop Prediction',
      description: 'AI-powered yield prediction',
      icon: '🌾',
      link: '/crop-prediction'
    },
    {
      title: 'Weather Forecast',
      description: 'Real-time weather data',
      icon: '🌤️',
      link: '/weather-forecast'
    },
    {
      title: 'Market Prices',
      description: 'Current market rates',
      icon: '💰',
      link: '/market-prices'
    },
    {
      title: 'Pest Detection',
      description: 'AI pest identification',
      icon: '🐛',
      link: '/pest-detection'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome back, {user?.name || 'Farmer'}! 👋
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Here's your farming dashboard with today's insights and quick actions.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {quickActions.map((action, index) => (
            <Link
              key={index}
              to={action.link}
              className="group block"
            >
              <div className="bg-white rounded-xl shadow-lg p-6 h-full transition-all hover:shadow-xl hover:transform hover:scale-105">
                <div className="text-center mb-4">
                  <div className="w-20 h-20 bg-gradient-to-r from-primary-600 to-primary-700 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-2">
                    {action.icon}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{action.title}</h3>
                  <p className="text-gray-600 text-sm">{action.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Weather & Market Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Weather Card */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Today's Weather</h3>
              <Link to="/weather-forecast" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                View Details →
              </Link>
            </div>
            {weatherData && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-4xl mb-2">🌤️</div>
                  <div className="text-2xl font-bold text-gray-900">{weatherData.current.temperature}°</div>
                  <div className="text-sm text-gray-600">Feels like {weatherData.current.temperature}°</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl mb-2">💧</div>
                  <div className="text-2xl font-bold text-gray-900">{weatherData.current.humidity}%</div>
                  <div className="text-sm text-gray-600">Humidity</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl mb-2">💨</div>
                  <div className="text-2xl font-bold text-gray-900">{weatherData.current.windSpeed}</div>
                  <div className="text-sm text-gray-600">Wind Speed</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl mb-2">🌧️</div>
                  <div className="text-2xl font-bold text-gray-900">{weatherData.current.rainfall}</div>
                  <div className="text-sm text-gray-600">Rainfall</div>
                </div>
              </div>
            )}
          </div>

          {/* Market Prices Card */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Market Prices</h3>
              <Link to="/market-prices" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                View All →
              </Link>
            </div>
            {marketData && (
              <div className="space-y-3">
                {Object.entries(marketData.current).map(([commodity, data]) => (
                  <div key={commodity} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-900 capitalize">{commodity}</div>
                      <div className="text-sm text-gray-600">per quintal</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">₹{data.modalPrice}</div>
                      <div className={`text-sm ${data.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {data.change > 0 ? '↑' : '↓'} {Math.abs(data.change)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Recent Activities</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {recentActivities.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <div className="text-6xl mb-4">📋</div>
                <div className="text-xl font-semibold text-gray-700">No activities yet</div>
                <div className="text-sm text-gray-600">Start farming activities to see them here</div>
              </div>
            ) : (
              recentActivities.map((activity, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="text-2xl mb-2">📅</div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{activity.type}</div>
                    <div className="text-sm text-gray-600">{activity.description}</div>
                    <div className="text-xs text-gray-500">{activity.time}</div>
                  </div>
                  <div className="text-sm text-gray-500 hover:text-gray-700">
                    View Details →
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Analytics Overview */}
        {analyticsData && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Summary Stats */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Activity Summary</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-3xl font-bold text-green-600">📊</div>
                  <div className="text-2xl font-bold text-gray-900">{analyticsData.summary.totalActivities}</div>
                  <div className="text-sm text-gray-600">Total Activities</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-3xl font-bold text-blue-600">📈</div>
                  <div className="text-2xl font-bold text-gray-900">{analyticsData.summary.byType.find(t => t.type === 'crop_prediction')?.count || 0}</div>
                  <div className="text-sm text-gray-600">Predictions</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-3xl font-bold text-yellow-600">🌤️</div>
                  <div className="text-2xl font-bold text-gray-900">{analyticsData.summary.byType.find(t => t.type === 'weather_check')?.count || 0}</div>
                  <div className="text-sm text-gray-600">Weather Checks</div>
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="col-span-2 bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Activity Trends</h3>
              <div className="space-y-4">
                {analyticsData.charts.map((chart, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-2">{chart.title}</h4>
                    <div className="h-64 bg-gray-100 rounded">
                      {/* Simple chart representation */}
                      <div className="h-full flex items-end justify-center">
                        {chart.data.map((point, pointIndex) => (
                          <div
                            key={pointIndex}
                            className="bg-primary-600 rounded"
                            style={{ height: `${(point.y / Math.max(...chart.data.map(p => p.y))) * 100}%` }}
                          ></div>
                        ))}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600 mt-2">{chart.type === 'line' ? 'Trend over time' : 'Values'}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Insights */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Key Insights</h3>
              <div className="space-y-3">
                {analyticsData.insights.map((insight, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="text-2xl mb-2">
                      {insight.type === 'crop_prediction' && '🌾'}
                      {insight.type === 'market' && '💰'}
                      {insight.type === 'weather' && '🌤️'}
                      {insight.type === 'soil' && '🌱'}
                      {insight.type === 'pest' && '🐛'}
                      {insight.type === 'irrigation' && '💧'}
                      {!['crop_prediction', 'market', 'weather', 'soil', 'pest', 'irrigation'].includes(insight.type) && '📊'}
                    </div>
                    <div className="flex-1">
                      <div>
                        <div className="font-medium text-gray-900">{insight.title}</div>
                        <div className="text-sm text-gray-600">{insight.description}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
