import axios from 'axios'

// Real market price APIs
const AGRI_MARKET_API_KEY = process.env.AGRI_MARKET_API_KEY
const AGRI_MARKET_BASE_URL = 'https://api.agrimarket.com/v1'

const E_NAM_API_KEY = process.env.E_NAM_API_KEY
const E_NAM_BASE_URL = 'https://enam.gov.in/api'

class MarketPriceService {
  constructor() {
    this.cache = new Map()
    this.CACHE_DURATION = 30 * 60 * 1000 // 30 minutes
  }

  async getMarketPrices(state, mandi, commodity, dateRange) {
    const cacheKey = `market_${state}_${mandi}_${commodity}_${dateRange}`
    const cached = this.cache.get(cacheKey)
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data
    }

    try {
      // Try to get data from AgriMarket API first
      const agriData = await this.fetchFromAgriMarket(state, mandi, commodity)
      
      // Fallback to e-NAM API if AgriMarket fails
      const enamData = agriData.success ? null : await this.fetchFromEnam(state, commodity)
      
      const marketData = agriData.success ? agriData : enamData

      if (marketData.success) {
        // Cache the result
        this.cache.set(cacheKey, {
          data: marketData,
          timestamp: Date.now()
        })
        return marketData
      } else {
        throw new Error('Failed to fetch market data from all sources')
      }
    } catch (error) {
      console.error('Market price API error:', error)
      throw new Error('Failed to fetch market price data')
    }
  }

  async fetchFromAgriMarket(state, mandi, commodity) {
    try {
      const response = await axios.get(`${AGRI_MARKET_BASE_URL}/prices`, {
        params: {
          state: state,
          market: mandi,
          commodity: commodity,
          api_key: AGRI_MARKET_API_KEY
        }
      })

      const data = response.data
      if (data.success && data.data) {
        return {
          success: true,
          data: this.formatAgriMarketData(data.data)
        }
      }
      
      return { success: false, error: 'No data available' }
    } catch (error) {
      console.error('AgriMarket API error:', error)
      return { success: false, error: error.message }
    }
  }

  async fetchFromEnam(state, commodity) {
    try {
      const response = await axios.get(`${E_NAM_BASE_URL}/mandi`, {
        params: {
          state: state,
          commodity: commodity,
          api_key: E_NAM_API_KEY
        }
      })

      const data = response.data
      if (data.success && data.mandi_prices) {
        return {
          success: true,
          data: this.formatEnamData(data.mandi_prices)
        }
      }
      
      return { success: false, error: 'No data available' }
    } catch (error) {
      console.error('e-NAM API error:', error)
      return { success: false, error: error.message }
    }
  }

  async getPriceTrends(commodity, state, period) {
    const cacheKey = `trends_${commodity}_${state}_${period}`
    const cached = this.cache.get(cacheKey)
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data
    }

    try {
      const response = await axios.get(`${AGRI_MARKET_BASE_URL}/trends`, {
        params: {
          commodity: commodity,
          state: state,
          period: period,
          api_key: AGRI_MARKET_API_KEY
        }
      })

      const trends = this.formatTrendsData(response.data)
      
      // Cache the result
      this.cache.set(cacheKey, {
        data: trends,
        timestamp: Date.now()
      })

      return trends
    } catch (error) {
      console.error('Price trends error:', error)
      throw new Error('Failed to fetch price trends')
    }
  }

  async getMarketComparison(commodities, states) {
    try {
      const comparisonPromises = commodities.map(commodity => 
        this.getMarketPrices(states[0], 'all', commodity, 'week')
      )

      const results = await Promise.all(comparisonPromises)
      
      return {
        success: true,
        data: commodities.map((commodity, index) => ({
          commodity,
          prices: states.map((state, stateIndex) => {
            const stateData = results.find(r => 
              r.data && r.data.location && r.data.location.state === state
            )
            return {
              state,
              price: stateData?.data?.modalPrice || 0,
              trend: stateData?.data?.change > 0 ? 'up' : 'down',
              change: Math.abs(stateData?.data?.change || 0)
            }
          })
        }))
      }
    } catch (error) {
      console.error('Market comparison error:', error)
      throw new Error('Failed to fetch market comparison')
    }
  }

  formatAgriMarketData(data) {
    return {
      location: {
        state: data.state,
        district: data.district,
        market: data.market
      },
      commodity: data.commodity,
      prices: {
        minPrice: data.min_price,
        modalPrice: data.modal_price,
        maxPrice: data.max_price
      },
      change: {
        percentage: data.change_percentage,
        value: data.change_value,
        trend: data.change_percentage > 0 ? 'up' : 'down'
      },
      priceHistory: data.price_history || [],
      timestamp: data.timestamp || new Date().toISOString()
    }
  }

  formatEnamData(data) {
    const prices = Array.isArray(data) ? data[0] : data
    
    return {
      location: {
        state: prices.state || 'Unknown',
        district: prices.district || 'Unknown',
        market: prices.market_name || 'Unknown'
      },
      commodity: prices.commodity || 'Unknown',
      prices: {
        minPrice: prices.min_price || 0,
        modalPrice: prices.modal_price || 0,
        maxPrice: prices.max_price || 0
      },
      change: {
        percentage: prices.price_change_percent || 0,
        value: prices.price_change_value || 0,
        trend: (prices.price_change_percent || 0) > 0 ? 'up' : 'down'
      },
      priceHistory: prices.price_history || [],
      timestamp: prices.timestamp || new Date().toISOString()
    }
  }

  formatTrendsData(data) {
    return {
      commodity: data.commodity,
      period: data.period,
      trends: data.trends || [],
      summary: {
        average: data.average_price || 0,
        min: data.min_price || 0,
        max: data.max_price || 0,
        volatility: data.volatility || 0
      },
      timestamp: data.timestamp || new Date().toISOString()
    }
  }

  generateMarketInsights(data) {
    const insights = []
    const avgChange = parseFloat(data.change.percentage)

    if (avgChange > 5) {
      insights.push({
        icon: '📈',
        type: 'bullish',
        text: `${data.commodity} prices are rising. Current modal price is ₹${data.prices.modalPrice}/quintal, up ${Math.abs(avgChange)}% from yesterday.`,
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

    if (data.prices.modalPrice > data.prices.minPrice * 1.2) {
      insights.push({
        icon: '💰',
        type: 'opportunity',
        text: `High demand in ${data.location.market} market. Selling opportunity with prices near maximum range.`,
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
      text: `Best nearby markets: ${data.location.market}, with competitive rates.`,
      recommendation: 'Compare prices across multiple markets before selling'
    })

    return insights
  }
}

export default new MarketPriceService()
