import Analytics from '../models/analyticsModel.js'

const getDashboardAnalytics = async (req, res) => {
  try {
    const { userId, timeRange = 'month' } = req.query

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      })
    }

    // Fetch real analytics data from database
    const analytics = await Analytics.aggregate([
      {
        $match: { userId: mongoose.Types.ObjectId(userId) },
        $group: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$timestamp'
          }
        },
        $sort: { _id: 1 }
      }
    ])

    // Process analytics data
    const processedData = processAnalyticsData(analytics)

    res.status(200).json({
      success: true,
      data: processedData,
      message: 'Analytics retrieved successfully'
    })

  } catch (error) {
    console.error('Analytics error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve analytics',
      error: error.message
    })
  }
}

function processAnalyticsData(analytics) {
  // Group by type
  const grouped = analytics.reduce((acc, item) => {
    const type = item.type
    if (!acc[type]) acc[type] = []
    acc[type].push(item)
    return acc
  }, {})

  // Calculate summary statistics
  const summary = {
    totalActivities: analytics.length,
    byType: Object.keys(grouped).map(type => ({
      type,
      count: grouped[type].length,
      percentage: ((grouped[type].length / analytics.length) * 100).toFixed(1)
    }))
  }

  // Get recent activities
  const recentActivities = analytics
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 10)

  // Calculate trends
  const trends = calculateTrends(analytics)

  return {
    summary,
    recentActivities,
    trends,
    charts: generateChartData(grouped),
    insights: generateInsights(grouped)
  }
}

function calculateTrends(analytics) {
  const trends = {}
  
  Object.keys(analytics.reduce((acc, item) => {
    const type = item.type
    if (!acc[type]) acc[type] = []
    acc[type].push(item)
    return acc
  }, {})).forEach(type => {
    const items = analytics.filter(a => a.type === type)
    
    if (items.length > 1) {
      // Calculate trend based on frequency over time
      const recent = items.slice(-7) // Last 7 days
      const older = items.slice(-14, -7) // Previous 7 days
      
      const recentCount = recent.length
      const olderCount = older.length
      
      trends[type] = {
        direction: recentCount > olderCount ? 'increasing' : 'decreasing',
        change: ((recentCount - olderCount) / olderCount * 100).toFixed(1),
        weeklyAverage: recentCount / 7
      }
    }
  })

  return trends
}

function generateChartData(grouped) {
  const charts = {}

  Object.keys(grouped).forEach(type => {
    const items = grouped[type]
    
    switch (type) {
      case 'crop_prediction':
        charts[type] = {
          type: 'line',
          title: 'Crop Yield Predictions Over Time',
          data: items.map(item => ({
            x: new Date(item.timestamp).toLocaleDateString(),
            y: item.data.predictedYield,
            confidence: item.data.confidence
          }))
        }
        break

      case 'market_view':
        charts[type] = {
          type: 'bar',
          title: 'Market Prices by Commodity',
          data: items.map(item => ({
            label: item.data.commodity,
            value: item.data.prices.modalPrice
          }))
        }
        break

      case 'weather_check':
        charts[type] = {
          type: 'line',
          title: 'Weather Checks Over Time',
          data: items.map(item => ({
            x: new Date(item.timestamp).toLocaleDateString(),
            y: item.data.temperature
          }))
        }
        break

      case 'soil_analysis':
        charts[type] = {
          type: 'doughnut',
          title: 'Average NPK Levels',
          data: items.slice(-5).reduce((acc, item) => {
            const avgNPK = items.slice(-5).reduce((sum, i) => ({
              nitrogen: sum.nitrogen + i.data.npk.nitrogen,
              phosphorus: sum.phosphorus + i.data.npk.phosphorus,
              potassium: sum.potassium + i.data.npk.potassium
            }), { nitrogen: 0, phosphorus: 0, potassium: 0 })
            
            return [
              { label: 'Nitrogen', value: avgNPK.nitrogen / 5 },
              { label: 'Phosphorus', value: avgNPK.phosphorus / 5 },
              { label: 'Potassium', value: avgNPK.potassium / 5 }
            ]
          }, [])
        }
        break

      case 'pest_detection':
        charts[type] = {
          type: 'bar',
          title: 'Pest Detection Confidence Levels',
          data: items.map(item => ({
            label: item.data.pestName,
            value: item.data.confidence
          }))
        }
        break

      case 'irrigation_schedule':
        charts[type] = {
          type: 'area',
          title: 'Water Usage by Crop',
          data: items.reduce((acc, item) => {
            const crop = item.data.cropType
            if (!acc[crop]) acc[crop] = 0
            acc[crop] += item.data.waterUsage
            return acc
          }, {})
        }
        break

      case 'farm_activity':
        charts[type] = {
          type: 'pie',
          title: 'Activities by Type',
          data: items.reduce((acc, item) => {
            const activity = item.data.activity
            if (!acc[activity]) acc[activity] = 0
            acc[activity] += 1
            return acc
          }, {})
        }
        break
    }
  })

  return charts
}

function generateInsights(grouped) {
  const insights = []

  // Crop prediction insights
  if (grouped.crop_prediction) {
    const predictions = grouped.crop_prediction
    const avgConfidence = predictions.reduce((sum, p) => sum + p.data.confidence, 0) / predictions.length
    
    insights.push({
      type: 'crop_prediction',
      title: 'Prediction Accuracy',
      description: `Average prediction confidence: ${avgConfidence.toFixed(1)}%`,
      recommendation: avgConfidence < 80 ? 'Consider collecting more data for better accuracy' : 'Prediction models are performing well'
    })
  }

  // Market insights
  if (grouped.market_view) {
    const markets = grouped.market_view
    const mostViewed = markets.reduce((max, item) => 
      item.data.commodity === max.data.commodity ? item : max, markets[0])
    
    insights.push({
      type: 'market',
      title: 'Market Interest',
      description: `Most viewed commodity: ${mostViewed.data.commodity}`,
      recommendation: 'Consider setting up price alerts for ' + mostViewed.data.commodity
    })
  }

  // Weather insights
  if (grouped.weather_check) {
    const weatherChecks = grouped.weather_check
    const avgTemp = weatherChecks.reduce((sum, w) => sum + w.data.temperature, 0) / weatherChecks.length
    
    insights.push({
      type: 'weather',
      title: 'Weather Monitoring',
      description: `Average checked temperature: ${avgTemp.toFixed(1)}°C`,
      recommendation: avgTemp > 30 ? 'High temperatures detected - increase irrigation' : 'Weather conditions are normal'
    })
  }

  // Soil insights
  if (grouped.soil_analysis) {
    const soilAnalyses = grouped.soil_analysis
    const avgNitrogen = soilAnalyses.reduce((sum, s) => sum + s.data.npk.nitrogen, 0) / soilAnalyses.length
    
    insights.push({
      type: 'soil',
      title: 'Soil Health',
      description: `Average nitrogen level: ${avgNitrogen.toFixed(1)} ppm`,
      recommendation: avgNitrogen < 30 ? 'Consider nitrogen-rich fertilizers' : 'Nitrogen levels are adequate'
    })
  }

  // Pest insights
  if (grouped.pest_detection) {
    const pestDetections = grouped.pest_detection
    const highRiskDetections = pestDetections.filter(p => p.data.severity === 'High' || p.data.severity === 'Very High')
    
    insights.push({
      type: 'pest',
      title: 'Pest Risk Assessment',
      description: `${highRiskDetections.length} high-risk pest detections found`,
      recommendation: highRiskDetections.length > 2 ? 'Implement integrated pest management strategy' : 'Pest monitoring is effective'
    })
  }

  // Irrigation insights
  if (grouped.irrigation_schedule) {
    const irrigationSchedules = grouped.irrigation_schedule
    const totalWaterUsage = irrigationSchedules.reduce((sum, s) => sum + s.data.waterUsage, 0)
    
    insights.push({
      type: 'irrigation',
      title: 'Water Usage',
      description: `Total water usage: ${totalWaterUsage.toFixed(0)} liters`,
      recommendation: totalWaterUsage > 10000 ? 'Consider water conservation techniques' : 'Water usage is within normal range'
    })
  }

  // Farm activity insights
  if (grouped.farm_activity) {
    const activities = grouped.farm_activity
    const mostFrequentActivity = Object.entries(activities.reduce((acc, item) => {
      const activity = item.data.activity
      if (!acc[activity]) acc[activity] = 0
      acc[activity] += 1
      return acc
    }, {})).sort((a, b) => b[1] - a[1])[0]
    
    insights.push({
      type: 'activity',
      title: 'Farm Activity Patterns',
      description: `Most frequent activity: ${mostFrequentActivity[0]}`,
      recommendation: mostFrequentActivity[0] === 'irrigation' ? 'Optimize irrigation schedule for better efficiency' : 'Activity patterns are normal'
    })
  }

  return insights
}

export {
  getDashboardAnalytics
}
