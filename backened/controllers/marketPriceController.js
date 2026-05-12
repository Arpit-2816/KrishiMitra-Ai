import MarketPriceService from '../services/marketPriceService.js'

const getMarketPrices = async (req, res) => {
  try {
    const { state, mandi, commodity, dateRange } = req.query

    if (!state || !commodity) {
      return res.status(400).json({
        success: false,
        message: 'State and commodity are required'
      })
    }

    const marketService = new MarketPriceService()
    
    // Get real market data
    const marketData = await marketService.getMarketPrices(state, mandi, commodity, dateRange || 'week')
    
    if (!marketData.success) {
      return res.status(404).json({
        success: false,
        message: 'Market data not available',
        error: marketData.error
      })
    }

    // Generate insights from real data
    const insights = marketService.generateMarketInsights(marketData.data)

    const response = {
      current: marketData.data,
      insights,
      lastUpdated: marketData.data.timestamp
    }

    res.status(200).json({
      success: true,
      data: response,
      message: 'Market prices retrieved successfully'
    })

  } catch (error) {
    console.error('Market prices error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch market price data',
      error: error.message
    })
  }
}

const getPriceTrends = async (req, res) => {
  try {
    const { commodity, state, period } = req.query

    if (!commodity || !state) {
      return res.status(400).json({
        success: false,
        message: 'Commodity and state are required'
      })
    }

    const marketService = new MarketPriceService()
    
    // Get real price trends
    const trends = await marketService.getPriceTrends(commodity, state, period || 'month')

    res.status(200).json({
      success: true,
      data: trends,
      message: 'Price trends retrieved successfully'
    })

  } catch (error) {
    console.error('Price trends error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch price trends',
      error: error.message
    })
  }
}

const getMarketComparison = async (req, res) => {
  try {
    const { commodities, states } = req.body

    if (!commodities || !states) {
      return res.status(400).json({
        success: false,
        message: 'Commodities and states are required'
      })
    }

    const marketService = new MarketPriceService()
    
    // Get real comparison data
    const comparison = await marketService.getMarketComparison(commodities, states)

    res.status(200).json({
      success: true,
      data: comparison,
      message: 'Market comparison generated successfully'
    })

  } catch (error) {
    console.error('Market comparison error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch market comparison',
      error: error.message
    })
  }
}

const generateMarketData = (commodity, mandi, state) => {
  const basePrice = {
    rice: 2800, wheat: 2200, maize: 1800, potato: 1500,
    tomato: 2500, onion: 2000, sugarcane: 3200, cotton: 6500
  }[commodity] || 2000

  const variation = basePrice * 0.15
  const minPrice = Math.round(basePrice - variation)
  const maxPrice = Math.round(basePrice + variation)
  const modalPrice = Math.round((minPrice + maxPrice) / 2)

  // Generate 7 days of price data
  const priceHistory = Array.from({length: 7}, (_, i) => {
    const dayVariation = (Math.random() - 0.5) * 200
    return {
      day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
      price: Math.round(modalPrice + dayVariation),
      date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }
  })

  // Calculate changes
  const prevModal = priceHistory[priceHistory.length - 2].price
  const change = ((modalPrice - prevModal) / prevModal * 100).toFixed(1)

  return {
    commodity,
    mandi,
    state,
    minPrice,
    modalPrice,
    maxPrice,
    change,
    priceHistory,
    lastUpdated: new Date().toISOString()
  }
}

const generateMultipleMarkets = (commodity) => {
  const markets = ['Baripada', 'Bhubaneswar', 'Cuttack', 'Rourkela', 'Balasore']
  return markets.map(market => {
    const base = {
      rice: 2800, wheat: 2200, maize: 1800, potato: 1500,
      tomato: 2500, onion: 2000, sugarcane: 3200, cotton: 6500
    }[commodity] || 2000
    
    const marketVariation = (Math.random() - 0.5) * 400
    const variation = (base + marketVariation) * 0.1
    const min = Math.round(base + marketVariation - variation)
    const max = Math.round(base + marketVariation + variation)
    const modal = Math.round((min + max) / 2)
    const trend = Math.random() > 0.5 ? 'up' : 'down'
    const change = (Math.random() * 10).toFixed(1)

    return { 
      commodity, 
      market, 
      min, 
      modal, 
      max, 
      trend, 
      change 
    }
  })
}

const generateMarketInsights = (data) => {
  const insights = []
  const avgChange = parseFloat(data.change)

  if (avgChange > 5) {
    insights.push({
      icon: '📈',
      type: 'bullish',
      text: `${data.commodity} prices are rising. Current modal price is ₹${data.modalPrice}/quintal, up ${Math.abs(avgChange)}% from yesterday.`,
      recommendation: 'Good time to sell if you have stock'
    })
  } else if (avgChange < -5) {
    insights.push({
      icon: '📉',
      type: 'bearish',
      text: `${data.commodity} prices are declining. Consider holding stock if possible. Down ${Math.abs(avgChange)}% from yesterday.`,
      recommendation: 'Wait for prices to recover before selling'
    })
  } else {
    insights.push({
      icon: '➡️',
      type: 'stable',
      text: `${data.commodity} prices are stable. Good time for trading with minimal volatility.`,
      recommendation: 'Monitor market for optimal selling opportunities'
    })
  }

  if (data.modalPrice > data.minPrice * 1.2) {
    insights.push({
      icon: '💰',
      type: 'opportunity',
      text: `High demand in ${data.mandi} market. Selling opportunity with prices near maximum range.`,
      recommendation: 'Consider selling now to maximize profits'
    })
  }

  insights.push({
    icon: '🌾',
    type: 'government',
    text: `Government MSP for reference: Check with local agricultural office for support prices.`,
    recommendation: 'Compare market prices with MSP for informed decisions'
  })

  insights.push({
    icon: '📍',
    type: 'location',
    text: `Best nearby markets: ${data.mandi}, with competitive rates.`,
    recommendation: 'Compare prices across multiple markets before selling'
  })

  return insights
}

const generatePriceTrends = (commodity, state, period) => {
  const days = period === 'month' ? 30 : period === 'quarter' ? 90 : 7
  const basePrice = {
    rice: 2800, wheat: 2200, maize: 1800, potato: 1500,
    tomato: 2500, onion: 2000, sugarcane: 3200, cotton: 6500
  }[commodity] || 2000

  return Array.from({length: days}, (_, i) => {
    const trend = Math.sin(i * 0.1) * 200
    const seasonalFactor = 1 + Math.sin((i / days) * Math.PI * 2) * 0.1
    const randomVariation = (Math.random() - 0.5) * 100
    
    return {
      date: new Date(Date.now() - (days - i - 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      price: Math.round(basePrice * seasonalFactor + trend + randomVariation),
      volume: Math.floor(Math.random() * 1000) + 500
    }
  })
}

const generateMarketComparison = (commodities, states) => {
  return commodities.map(commodity => {
    return {
      commodity,
      prices: states.map(state => {
        const base = {
          rice: 2800, wheat: 2200, maize: 1800, potato: 1500,
          tomato: 2500, onion: 2000, sugarcane: 3200, cotton: 6500
        }[commodity] || 2000
        
        const stateVariation = {
          'odisha': 0, 'bihar': -50, 'westbengal': -30, 'punjab': 100,
          'haryana': 80, 'uttarpradesh': -20, 'madhyapradesh': -40
        }[state] || 0
        
        return {
          state,
          price: Math.round(base + stateVariation + (Math.random() - 0.5) * 200),
          trend: Math.random() > 0.5 ? 'up' : 'down'
        }
      })
    }
  })
}

export {
  getMarketPrices,
  getPriceTrends,
  getMarketComparison
}
