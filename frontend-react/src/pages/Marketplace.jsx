import React, { useState, useEffect } from 'react'

const Marketplace = () => {
  const [activeTab, setActiveTab] = useState('products')
  const [products, setProducts] = useState([])
  const [services, setServices] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [cart, setCart] = useState([])

  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'seeds', name: 'Seeds & Planting Material' },
    { id: 'fertilizers', name: 'Fertilizers & Nutrients' },
    { id: 'pesticides', name: 'Pesticides & Herbicides' },
    { id: 'tools', name: 'Farm Tools & Equipment' },
    { id: 'irrigation', name: 'Irrigation Systems' },
    { id: 'machinery', name: 'Farm Machinery' }
  ]

  useEffect(() => {
    // Load mock data
    setProducts([
      {
        id: 1,
        name: 'Premium Rice Seeds - Basmati',
        category: 'seeds',
        price: 450,
        unit: 'kg',
        seller: 'AgriStore Pro',
        rating: 4.5,
        reviews: 234,
        image: 'https://images.unsplash.com/photo-1592937405368-3c0d1f5d5b7c?q=80&w=400&auto=format&fit=crop',
        description: 'High-quality Basmati rice seeds with 95% germination rate',
        inStock: true
      },
      {
        id: 2,
        name: 'Organic NPK Fertilizer 20-20-20',
        category: 'fertilizers',
        price: 1200,
        unit: 'bag (50kg)',
        seller: 'GreenGrow Solutions',
        rating: 4.8,
        reviews: 156,
        image: 'https://images.unsplash.com/photo-1574944908432-3d8e1a1f3c4c?q=80&w=400&auto=format&fit=crop',
        description: 'Balanced NPK fertilizer for optimal crop growth',
        inStock: true
      },
      {
        id: 3,
        name: 'Drip Irrigation Kit (1 Acre)',
        category: 'irrigation',
        price: 8500,
        unit: 'set',
        seller: 'IrrigationTech',
        rating: 4.6,
        reviews: 89,
        image: 'https://images.unsplash.com/photo-1561646469-6e4d4d6e6e6e?q=80&w=400&auto=format&fit=crop',
        description: 'Complete drip irrigation system for 1 acre with all accessories',
        inStock: true
      },
      {
        id: 4,
        name: 'Bio-Pesticide (Organic)',
        category: 'pesticides',
        price: 650,
        unit: 'liter',
        seller: 'EcoFarm Supplies',
        rating: 4.3,
        reviews: 112,
        image: 'https://images.unsplash.com/photo-1585829364299-4b1e5f0b6f3a?q=80&w=400&auto=format&fit=crop',
        description: 'Organic pesticide safe for all crops and environment',
        inStock: true
      },
      {
        id: 5,
        name: 'Power Tiller (5HP)',
        category: 'machinery',
        price: 45000,
        unit: 'piece',
        seller: 'FarmMachinery Hub',
        rating: 4.7,
        reviews: 67,
        image: 'https://images.unsplash.com/photo-1585829364299-4b1e5f0b6f3a?q=80&w=400&auto=format&fit=crop',
        description: 'Compact power tiller suitable for small to medium farms',
        inStock: false
      }
    ])

    setServices([
      {
        id: 1,
        name: 'Soil Testing Service',
        category: 'testing',
        price: 1500,
        unit: 'test',
        provider: 'AgriLab Pro',
        rating: 4.9,
        reviews: 423,
        image: 'https://images.unsplash.com/photo-1542831021-7489c329a7b5?q=80&w=400&auto=format&fit=crop',
        description: 'Comprehensive soil analysis with detailed recommendations',
        location: 'Available nationwide'
      },
      {
        id: 2,
        name: 'Farm Equipment Rental',
        category: 'rental',
        price: 2000,
        unit: 'day',
        provider: 'FarmRent Services',
        rating: 4.4,
        reviews: 189,
        image: 'https://images.unsplash.com/photo-1500937384206-0e1f8d2b5f78?q=80&w=400&auto=format&fit=crop',
        description: 'Rent tractors, harvesters, and other farm equipment',
        location: 'Within 50km radius'
      },
      {
        id: 3,
        name: 'Agricultural Consultation',
        category: 'consultation',
        price: 3000,
        unit: 'visit',
        provider: 'Expert Agronomists',
        rating: 4.8,
        reviews: 267,
        image: 'https://images.unsplash.com/photo-1500937384206-0e1f8d2b5f78?q=80&w=400&auto=format&fit=crop',
        description: 'Expert agricultural advice and farm management consultation',
        location: 'Home visit available'
      }
    ])
  }, [])

  const addToCart = (item, type) => {
    const cartItem = {
      ...item,
      type,
      quantity: 1,
      addedAt: new Date().toISOString()
    }
    setCart(prev => [...prev, cartItem])
    alert(`${item.name} added to cart!`)
  }

  const removeFromCart = (itemId) => {
    setCart(prev => prev.filter(item => item.id !== itemId))
  }

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const filteredServices = services.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const renderStars = (rating) => {
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)

    return (
      <div className="flex items-center">
        {[...Array(fullStars)].map((_, i) => (
          <span key={i} className="text-yellow-400">★</span>
        ))}
        {hasHalfStar && <span className="text-yellow-400">☆</span>}
        {[...Array(emptyStars)].map((_, i) => (
          <span key={i} className="text-gray-300">★</span>
        ))}
        <span className="ml-2 text-sm text-gray-600">({rating})</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🛒 Agricultural Marketplace
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Buy seeds, fertilizers, equipment, and services • Connect with verified sellers • Best prices guaranteed
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products, services, or sellers..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-lg p-1 mb-8">
          <div className="flex">
            {[
              { id: 'products', label: 'Products', icon: '🛒' },
              { id: 'services', label: 'Services', icon: '🔧' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-6 py-3 rounded-lg font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Products Tab */}
            {activeTab === 'products' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.length === 0 ? (
                  <div className="col-span-full text-center py-12">
                    <div className="text-6xl mb-4 opacity-50">🔍</div>
                    <div className="text-xl font-semibold text-gray-900 mb-2">No products found</div>
                    <div className="text-gray-600">Try adjusting your search or filters</div>
                  </div>
                ) : (
                  filteredProducts.map(product => (
                    <div key={product.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                      <div className="aspect-w-16 aspect-h-12 bg-gray-100">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-gray-900 flex-1 mr-2">{product.name}</h3>
                          {!product.inStock && (
                            <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-medium">
                              Out of Stock
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                        <div className="flex items-center mb-3">
                          {renderStars(product.rating)}
                          <span className="ml-auto text-sm text-gray-500">({product.reviews} reviews)</span>
                        </div>
                        <div className="flex justify-between items-center mb-3">
                          <div>
                            <span className="text-2xl font-bold text-primary-600">₹{product.price}</span>
                            <span className="text-sm text-gray-600">/{product.unit}</span>
                          </div>
                          <div className="text-sm text-gray-600">by {product.seller}</div>
                        </div>
                        <button
                          onClick={() => addToCart(product, 'product')}
                          disabled={!product.inStock}
                          className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Services Tab */}
            {activeTab === 'services' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredServices.length === 0 ? (
                  <div className="col-span-full text-center py-12">
                    <div className="text-6xl mb-4 opacity-50">🔍</div>
                    <div className="text-xl font-semibold text-gray-900 mb-2">No services found</div>
                    <div className="text-gray-600">Try adjusting your search or filters</div>
                  </div>
                ) : (
                  filteredServices.map(service => (
                    <div key={service.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                      <div className="aspect-w-16 aspect-h-12 bg-gray-100">
                        <img
                          src={service.image}
                          alt={service.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-gray-900 mb-2">{service.name}</h3>
                        <p className="text-sm text-gray-600 mb-3">{service.description}</p>
                        <div className="flex items-center mb-3">
                          {renderStars(service.rating)}
                          <span className="ml-auto text-sm text-gray-500">({service.reviews} reviews)</span>
                        </div>
                        <div className="text-sm text-gray-600 mb-3">📍 {service.location}</div>
                        <div className="flex justify-between items-center mb-3">
                          <div>
                            <span className="text-2xl font-bold text-primary-600">₹{service.price}</span>
                            <span className="text-sm text-gray-600">/{service.unit}</span>
                          </div>
                          <div className="text-sm text-gray-600">by {service.provider}</div>
                        </div>
                        <button
                          onClick={() => addToCart(service, 'service')}
                          className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 px-4 rounded-lg transition-all"
                        >
                          Book Service
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Cart Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Shopping Cart</h3>
                <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">
                  {cart.length}
                </div>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4 opacity-50">🛒</div>
                  <div className="text-gray-600">Your cart is empty</div>
                </div>
              ) : (
                <>
                  <div className="space-y-3 max-h-96 overflow-y-auto mb-4">
                    {cart.map(item => (
                      <div key={item.id} className="border border-gray-200 rounded-lg p-3">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-gray-900 flex-1 mr-2">{item.name}</h4>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-red-500 hover:text-red-700 p-1"
                          >
                            🗑
                          </button>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-600">₹{item.price} × {item.quantity}</span>
                          <span className="font-medium">₹{item.price * item.quantity}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-bold text-gray-900">Total:</span>
                      <span className="text-2xl font-bold text-primary-600">₹{getTotalPrice()}</span>
                    </div>
                    <button className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-6 rounded-lg transition-all">
                      Proceed to Checkout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Marketplace
