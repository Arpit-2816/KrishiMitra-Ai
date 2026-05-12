import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaChevronDown } from 'react-icons/fa'

const Home = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)

  const heroImages = [
    'https://images.unsplash.com/photo-1500937384206-0e1f8d2b5f78?q=80&w=1400&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1574944908432-23b4d0e6d4a3?q=80&w=1400&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1592982143390-03c8962945db?q=80&w=1400&auto=format&fit=crop'
  ]

  const features = [
    {
      title: 'Crop Prediction',
      description: 'AI-powered crop yield prediction with 95% accuracy',
      icon: '🌾',
      link: '/crop-prediction',
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Weather Forecast',
      description: 'Real-time weather updates and farming recommendations',
      icon: '🌤️',
      link: '/weather-forecast',
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Market Prices',
      description: 'Live market prices and trend analysis',
      icon: '💰',
      link: '/market-prices',
      color: 'from-yellow-500 to-yellow-600'
    },
    {
      title: 'Pest Detection',
      description: 'AI-based pest identification and treatment suggestions',
      icon: '🐛',
      link: '/pest-detection',
      color: 'from-red-500 to-red-600'
    },
    {
      title: 'Soil Analysis',
      description: 'Comprehensive soil health analysis and recommendations',
      icon: '🌱',
      link: '/soil-analysis',
      color: 'from-emerald-500 to-emerald-600'
    },
    {
      title: 'Yield Optimization',
      description: 'Advanced yield optimization strategies',
      icon: '📈',
      link: '/yield-optimization',
      color: 'from-purple-500 to-purple-600'
    },
    {
      title: 'Irrigation Advice',
      description: 'Smart irrigation scheduling and water management',
      icon: '💧',
      link: '/irrigation',
      color: 'from-cyan-500 to-cyan-600'
    },
    {
      title: 'Farm Management',
      description: 'Complete farm management tools and resources',
      icon: '🚜',
      link: '/farm-management',
      color: 'from-orange-500 to-orange-600'
    }
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % heroImages.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const flipInterval = setInterval(() => {
      setIsFlipped((prev) => !prev)
    }, 3000)

    return () => clearInterval(flipInterval)
  }, [])

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen overflow-hidden">
        {/* Background Images */}
        <div className="absolute inset-0">
          {heroImages.map((image, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentImageIndex ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                src={image}
                alt={`Hero image ${index + 1}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-50"></div>
            </div>
          ))}
        </div>

        {/* Hero Content */}
        <div className="relative z-10 h-full flex items-center justify-center">
          <div className="text-center text-white px-4">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-pulse">
              KrishiMitra AI
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto animate-bounce">
              Empowering Indian farmers with AI-driven agricultural solutions for better yield, 
              sustainable farming, and informed decision-making.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/crop-prediction"
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-105"
              >
                Get Started
              </Link>
              <Link
                to="/about"
                className="border-2 border-white text-white hover:bg-white hover:text-gray-900 px-8 py-4 rounded-lg font-bold text-lg transition-all"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white animate-bounce">
          <FaChevronDown className="text-2xl" />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Key Features
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Comprehensive agricultural solutions powered by artificial intelligence
            </p>
          </div>

          {/* Feature Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Link
                key={index}
                to={feature.link}
                className="group block"
              >
                <div className="bg-white rounded-xl shadow-lg p-6 h-full transition-all duration-300 hover:shadow-2xl hover:transform hover:scale-105">
                  <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-full flex items-center justify-center text-white text-2xl mb-4 group-hover:animate-pulse`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-green-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 group-hover:text-gray-700 transition-colors">
                    {feature.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-green-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">50,000+</div>
              <div className="text-xl">Farmers Helped</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">95%</div>
              <div className="text-xl">Prediction Accuracy</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">1M+</div>
              <div className="text-xl">Acres Analyzed</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">24/7</div>
              <div className="text-xl">Support Available</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Transform Your Farming?
          </h2>
          <p className="text-xl mb-8 text-gray-300">
            Join thousands of farmers who are already using AI to improve their yield and 
            make data-driven decisions for their farms.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/signup"
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-105"
            >
              Sign Up Free
            </Link>
            <Link
              to="/contact"
              className="border-2 border-white text-white hover:bg-white hover:text-gray-900 px-8 py-4 rounded-lg font-bold text-lg transition-all"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
