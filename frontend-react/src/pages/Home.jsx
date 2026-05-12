import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaChevronDown, FaPlay, FaStar, FaUsers, FaMapMarkerAlt, FaCheck, FaQuoteLeft } from 'react-icons/fa'
import { getHeroImage, getFeatureIcon, placeholderImages } from '../utils/imageUtils'

const Home = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const [statsAnimated, setStatsAnimated] = useState(false)

  const heroImages = [
    placeholderImages.hero1,
    placeholderImages.hero2,
    placeholderImages.hero3
  ]

  const features = [
    {
      title: 'Crop Prediction',
      description: 'AI-powered crop yield prediction with 95% accuracy using advanced ML models',
      icon: getFeatureIcon('crop'),
      link: '/crop-prediction',
      color: 'from-green-500 to-green-600',
      stats: '95% Accuracy'
    },
    {
      title: 'Weather Forecast',
      description: 'Real-time weather updates and farming recommendations with 7-day predictions',
      icon: getFeatureIcon('weather'),
      link: '/weather-forecast',
      color: 'from-blue-500 to-blue-600',
      stats: '7-Day Forecast'
    },
    {
      title: 'Market Prices',
      description: 'Live market prices and trend analysis for better selling decisions',
      icon: getFeatureIcon('market'),
      link: '/market-prices',
      color: 'from-yellow-500 to-yellow-600',
      stats: 'Live Updates'
    },
    {
      title: 'Pest Detection',
      description: 'AI-based pest identification and treatment suggestions with image recognition',
      icon: getFeatureIcon('pest'),
      link: '/pest-detection',
      color: 'from-red-500 to-red-600',
      stats: 'AI-Powered'
    },
    {
      title: 'Soil Analysis',
      description: 'Comprehensive soil health analysis and recommendations for optimal growth',
      icon: getFeatureIcon('soil'),
      link: '/soil-analysis',
      color: 'from-emerald-500 to-emerald-600',
      stats: 'Detailed Reports'
    },
    {
      title: 'Yield Optimization',
      description: 'Advanced yield optimization strategies using data-driven insights',
      icon: getFeatureIcon('yield'),
      link: '/yield-optimization',
      color: 'from-purple-500 to-purple-600',
      stats: 'Data-Driven'
    },
    {
      title: 'Irrigation Advice',
      description: 'Smart irrigation scheduling and water management for efficient farming',
      icon: getFeatureIcon('irrigation'),
      link: '/irrigation',
      color: 'from-cyan-500 to-cyan-600',
      stats: 'Smart Scheduling'
    },
    {
      title: 'Farm Management',
      description: 'Complete farm management tools and resources for modern agriculture',
      icon: getFeatureIcon('farm'),
      link: '/farm-management',
      color: 'from-orange-500 to-orange-600',
      stats: 'All-in-One'
    }
  ]

  const testimonials = [
    {
      name: 'Rajesh Kumar',
      location: 'Punjab, India',
      rating: 5,
      text: 'KrishiMitra AI helped me increase my crop yield by 40% with accurate predictions and timely advice.',
      image: placeholderImages.farmer
    },
    {
      name: 'Priya Sharma',
      location: 'Maharashtra, India',
      rating: 5,
      text: 'The pest detection feature saved my crops from complete destruction. Highly recommended!',
      image: placeholderImages.farmer
    },
    {
      name: 'Amit Singh',
      location: 'Uttar Pradesh, India',
      rating: 5,
      text: 'Market price insights helped me get the best rates for my produce. Game changer for farmers.',
      image: placeholderImages.farmer
    }
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % heroImages.length)
    }, 6000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    setIsVisible(true)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      const statsSection = document.getElementById('stats-section')
      if (statsSection) {
        const rect = statsSection.getBoundingClientRect()
        if (rect.top < window.innerHeight * 0.8) {
          setStatsAnimated(true)
        }
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen overflow-hidden bg-gradient-to-br from-green-50 to-blue-50">
        {/* Background Images with Overlay */}
        <div className="absolute inset-0">
          {heroImages.map((image, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-all duration-1000 ${
                index === currentImageIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
              }`}
            >
              <img
                src={image}
                alt={`Agricultural landscape ${index + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.background = getHeroImage(index)
                  e.target.style.display = 'none'
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-green-900/80 to-blue-900/60"></div>
            </div>
          ))}
        </div>

        {/* Floating Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full animate-bounce"
               style={{ animationDelay: '0s', animationDuration: '3s' }}></div>
          <div className="absolute top-40 right-20 w-16 h-16 bg-green-400/20 rounded-full animate-bounce"
               style={{ animationDelay: '1s', animationDuration: '4s' }}></div>
          <div className="absolute bottom-32 left-1/4 w-12 h-12 bg-blue-400/20 rounded-full animate-bounce"
               style={{ animationDelay: '2s', animationDuration: '5s' }}></div>
        </div>

        {/* Hero Content */}
        <div className={`relative z-10 h-full flex items-center justify-center transition-all duration-1000 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}>
          <div className="text-center text-white px-4 max-w-5xl mx-auto">
            <div className="mb-6">
              <span className="inline-block px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium mb-4">
                🌟 Trusted by 50,000+ Farmers Across India
              </span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              <span className="bg-gradient-to-r from-white to-green-200 bg-clip-text text-transparent">
                KrishiMitra AI
              </span>
              <br />
              <span className="text-3xl md:text-5xl text-green-200">
                Smart Farming for Modern India
              </span>
            </h1>

            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto text-green-100 leading-relaxed">
              Empowering Indian farmers with AI-driven agricultural solutions for better yield,
              sustainable farming, and informed decision-making.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Link
                to="/crop-prediction"
                className="group bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 hover:shadow-2xl flex items-center justify-center gap-2"
              >
                <FaPlay className="text-sm" />
                Get Started Free
              </Link>
              <Link
                to="/about"
                className="group border-2 border-white/30 text-white hover:bg-white hover:text-gray-900 px-8 py-4 rounded-xl font-bold text-lg transition-all backdrop-blur-sm flex items-center justify-center gap-2"
              >
                <FaStar className="text-sm" />
                Learn More
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center gap-6 text-sm text-green-200">
              <div className="flex items-center gap-2">
                <FaUsers className="text-green-400" />
                <span>50,000+ Farmers</span>
              </div>
              <div className="flex items-center gap-2">
                <FaMapMarkerAlt className="text-green-400" />
                <span>Pan-India Coverage</span>
              </div>
              <div className="flex items-center gap-2">
                <FaStar className="text-green-400" />
                <span>4.9★ Rating</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white animate-bounce">
          <FaChevronDown className="text-2xl opacity-80" />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-green-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Powerful AI Features for Modern Farming
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Comprehensive agricultural solutions powered by cutting-edge artificial intelligence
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
                <div className="bg-white rounded-2xl shadow-lg p-6 h-full transition-all duration-300 hover:shadow-2xl hover:transform hover:scale-105 hover:-translate-y-2 border border-gray-100">
                  <div className="relative mb-4">
                    <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center text-white text-2xl mb-4 group-hover:animate-pulse shadow-lg`}>
                      {feature.icon}
                    </div>
                    <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                      {feature.stats}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-green-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 group-hover:text-gray-700 transition-colors leading-relaxed">
                    {feature.description}
                  </p>
                  <div className="mt-4 flex items-center text-green-600 font-medium group-hover:text-green-700">
                    <span>Learn more</span>
                    <FaChevronDown className="ml-2 transform rotate-[-90deg] group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats-section" className="py-20 bg-gradient-to-r from-green-600 to-green-700 text-white relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Trusted by Farmers Nationwide</h2>
            <p className="text-xl text-green-100">Real impact, real results</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div className={`transition-all duration-1000 ${statsAnimated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="text-4xl md:text-5xl font-bold mb-2 text-white">50,000+</div>
              <div className="text-xl text-green-100">Farmers Helped</div>
              <div className="w-16 h-1 bg-green-300 mx-auto mt-2 rounded-full"></div>
            </div>
            <div className={`transition-all duration-1000 delay-200 ${statsAnimated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="text-4xl md:text-5xl font-bold mb-2 text-white">95%</div>
              <div className="text-xl text-green-100">Prediction Accuracy</div>
              <div className="w-16 h-1 bg-green-300 mx-auto mt-2 rounded-full"></div>
            </div>
            <div className={`transition-all duration-1000 delay-400 ${statsAnimated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="text-4xl md:text-5xl font-bold mb-2 text-white">1M+</div>
              <div className="text-xl text-green-100">Acres Analyzed</div>
              <div className="w-16 h-1 bg-green-300 mx-auto mt-2 rounded-full"></div>
            </div>
            <div className={`transition-all duration-1000 delay-600 ${statsAnimated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="text-4xl md:text-5xl font-bold mb-2 text-white">24/7</div>
              <div className="text-xl text-green-100">Support Available</div>
              <div className="w-16 h-1 bg-green-300 mx-auto mt-2 rounded-full"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              What Farmers Say About Us
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Real stories from real farmers who transformed their farming with KrishiMitra AI
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-gradient-to-br from-gray-50 to-green-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-center mb-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full mr-4 object-cover"
                  />
                  <div>
                    <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                    <p className="text-gray-600 text-sm">{testimonial.location}</p>
                  </div>
                </div>
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <FaStar key={i} className="text-yellow-400" />
                  ))}
                </div>
                <FaQuoteLeft className="text-green-200 text-2xl mb-4" />
                <p className="text-gray-700 italic leading-relaxed">"{testimonial.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-gray-900 to-gray-800 text-white relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-96 h-96 bg-green-600/10 rounded-full -translate-x-48 -translate-y-48"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full translate-x-48 translate-y-48"></div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Transform Your Farming?
          </h2>
          <p className="text-xl mb-8 text-gray-300 leading-relaxed">
            Join thousands of farmers who are already using AI to improve their yield and
            make data-driven decisions for their farms. Start your journey today.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Link
              to="/signup"
              className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 hover:shadow-2xl flex items-center justify-center gap-2"
            >
              <FaCheck className="text-sm" />
              Sign Up Free
            </Link>
            <Link
              to="/contact"
              className="border-2 border-white/30 text-white hover:bg-white hover:text-gray-900 px-8 py-4 rounded-xl font-bold text-lg transition-all backdrop-blur-sm flex items-center justify-center gap-2"
            >
              <FaStar className="text-sm" />
              Contact Us
            </Link>
          </div>

          <div className="text-gray-400 text-sm">
            No credit card required • 14-day free trial • Cancel anytime
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
