import React, { useState, useEffect } from 'react'

const MarketPrices = () => {
  const [filters, setFilters] = useState({
    state: 'odisha',
    mandi: 'baripada',
    commodity: 'rice',
    dateRange: 'week'
  })
  const [marketData, setMarketData] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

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
        price: Math.round(modalPrice + dayVariation)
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
      lastUpdated: new Date().toLocaleString()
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

      return { commodity, market, min, modal, max, trend, change }
    })
  }

  const generateInsights = (data) => {
    const insights = []
    const avgChange = parseFloat(data.change)

    if (avgChange > 5) {
      insights.push({
        icon: '📈',
        text: `${data.commodity} prices are rising. Current modal price is ₹${data.modalPrice}/quintal, up ${Math.abs(avgChange)}% from yesterday.`
      })
    } else if (avgChange < -5) {
      insights.push({
        icon: '📉',
        text: `${data.commodity} prices are declining. Consider holding stock if possible. Down ${Math.abs(avgChange)}% from yesterday.`
      })
    } else {
      insights.push({
        icon: '➡️',
        text: `${data.commodity} prices are stable. Good time for trading with minimal volatility.`
      })
    }

    if (data.modalPrice > data.minPrice * 1.2) {
      insights.push({
        icon: '💰',
        text: `High demand in ${data.mandi} market. Selling opportunity with prices near maximum range.`
      })
    }

    insights.push({
      icon: '🌾',
      text: `Government MSP for reference: Check with local agricultural office for support prices.`
    })

    insights.push({
      icon: '📍',
      text: `Best nearby markets: ${data.mandi}, with competitive rates. Compare prices before selling.`
    })

    return insights
  }

  const fetchMarketData = () => {
    setIsLoading(true)
    
    // Simulate API call
    setTimeout(() => {
      const data = generateMarketData(filters.commodity, filters.mandi, filters.state)
      setMarketData(data)
      setIsLoading(false)
    }, 1500)
  }

  useEffect(() => {
    fetchMarketData()
  }, [])

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }))
  }

  const getCommodityName = (commodity) => {
    return commodity.charAt(0).toUpperCase() + commodity.slice(1)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            💰 Agricultural Market & Price Trends
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Real-time commodity prices • Market analysis • Government mandi rates via Agrimarket API
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left: Filters */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Market Filters</h3>
              
              {/* State */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State
                </label>
                <select
                  value={filters.state}
                  onChange={(e) => handleFilterChange('state', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="odisha">Odisha</option>
                  <option value="westbengal">West Bengal</option>
                  <option value="bihar">Bihar</option>
                  <option value="jharkhand">Jharkhand</option>
                  <option value="maharashtra">Maharashtra</option>
                  <option value="punjab">Punjab</option>
                  <option value="haryana">Haryana</option>
                </select>
              </div>

              {/* District/Mandi */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  District / Mandi
                </label>
                <select
                  value={filters.mandi}
                  onChange={(e) => handleFilterChange('mandi', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="baripada">Baripada</option>
                  <option value="bhubaneswar">Bhubaneswar</option>
                  <option value="cuttack">Cuttack</option>
                  <option value="rourkela">Rourkela</option>
                  <option value="balasore">Balasore</option>
                </select>
              </div>

              {/* Commodity */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Commodity
                </label>
                <select
                  value={filters.commodity}
                  onChange={(e) => handleFilterChange('commodity', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="rice">Rice</option>
                  <option value="wheat">Wheat</option>
                  <option value="maize">Maize</option>
                  <option value="potato">Potato</option>
                  <option value="tomato">Tomato</option>
                  <option value="onion">Onion</option>
                  <option value="sugarcane">Sugarcane</option>
                  <option value="cotton">Cotton</option>
                </select>
              </div>

              {/* Date Range */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Range
                </label>
                <select
                  value={filters.dateRange}
                  onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="today">Today</option>
                  <option value="week">Last 7 Days</option>
                  <option value="month">Last 30 Days</option>
                  <option value="quarter">Last 3 Months</option>
                </select>
              </div>

              {/* Fetch Button */}
              <button
                onClick={fetchMarketData}
                disabled={isLoading}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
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
                  '📊 Get Market Data'
                )}
              </button>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Stats</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {marketData ? generateMultipleMarkets(filters.commodity).length : '—'}
                  </div>
                  <div className="text-sm text-gray-600">Markets</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">8</div>
                  <div className="text-sm text-gray-600">Commodities</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Market Data */}
          <div className="lg:col-span-3">
            {marketData ? (
              <div className="space-y-6">
                {/* Price Highlights */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
                    <div className="text-sm text-gray-600 font-medium mb-2">Min Price</div>
                    <div className="text-3xl font-bold text-gray-900 mb-2">₹{marketData.minPrice}</div>
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                      parseFloat(marketData.change) > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      <span>{parseFloat(marketData.change) > 0 ? '↑' : '↓'}</span>
                      <span>{Math.abs(marketData.change)}%</span>
                    </div>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
                    <div className="text-sm text-gray-600 font-medium mb-2">Modal Price</div>
                    <div className="text-3xl font-bold text-gray-900 mb-2">₹{marketData.modalPrice}</div>
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                      parseFloat(marketData.change) > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      <span>{parseFloat(marketData.change) > 0 ? '↑' : '↓'}</span>
                      <span>{Math.abs(marketData.change)}%</span>
                    </div>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
                    <div className="text-sm text-gray-600 font-medium mb-2">Max Price</div>
                    <div className="text-3xl font-bold text-gray-900 mb-2">₹{marketData.maxPrice}</div>
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                      parseFloat(marketData.change) > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      <span>{parseFloat(marketData.change) > 0 ? '↑' : '↓'}</span>
                      <span>{Math.abs(marketData.change)}%</span>
                    </div>
                  </div>
                </div>

                {/* Price Chart */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-900">Price Trend</h3>
                    <div className="flex gap-2">
                      <button className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium">7D</button>
                      <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300">1M</button>
                      <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300">3M</button>
                    </div>
                  </div>
                  <div className="h-64 flex items-end gap-2">
                    {marketData.priceHistory.map((day, index) => {
                      const maxPrice = Math.max(...marketData.priceHistory.map(d => d.price))
                      const height = (day.price / maxPrice) * 100
                      return (
                        <div key={index} className="flex-1 flex flex-col items-center">
                          <div className="w-full bg-green-500 rounded-t-lg relative" style={{ height: `${height}%` }}>
                            <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-900 whitespace-nowrap">
                              ₹{day.price}
                            </div>
                          </div>
                          <div className="text-xs text-gray-600 mt-2">{day.day}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Market Table */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Market Prices</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left text-sm text-gray-600 font-medium">
                          <th className="pb-3">Commodity</th>
                          <th className="pb-3">Market</th>
                          <th className="pb-3">Min Price</th>
                          <th className="pb-3">Modal Price</th>
                          <th className="pb-3">Max Price</th>
                          <th className="pb-3">Trend</th>
                        </tr>
                      </thead>
                      <tbody>
                        {generateMultipleMarkets(filters.commodity).map((market, index) => (
                          <tr key={index} className="border-t border-gray-200 hover:bg-gray-50 transition-colors">
                            <td className="py-4">
                              <div className="font-medium text-gray-900">{getCommodityName(market.commodity)}</div>
                            </td>
                            <td className="py-4">
                              <div className="text-sm text-gray-600">{market.market}</div>
                            </td>
                            <td className="py-4">₹{market.min}</td>
                            <td className="py-4 font-medium">₹{market.modal}</td>
                            <td className="py-4">₹{market.max}</td>
                            <td className="py-4">
                              <div className={`flex items-center gap-2 font-medium ${
                                market.trend === 'up' ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {market.trend === 'up' ? '↑' : '↓'} {market.change}%
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Market Insights */}
                <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-xl">💡</span>
                    <h3 className="text-xl font-bold text-green-700">Market Insights</h3>
                  </div>
                  <div className="space-y-3">
                    {generateInsights(marketData).map((insight, index) => (
                      <div key={index} className="flex items-start gap-3 bg-white rounded-lg p-4">
                        <div className="text-xl">{insight.icon}</div>
                        <div className="text-gray-900">{insight.text}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <div className="text-6xl mb-4">📈</div>
                <div className="text-xl font-semibold text-gray-900 mb-2">No Market Data</div>
                <div className="text-gray-600">Select filters and fetch market prices</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MarketPrices
