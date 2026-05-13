import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { FaChevronDown, FaUser, FaSignOutAlt, FaBars, FaTimes } from 'react-icons/fa'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isFeaturesOpen, setIsFeaturesOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [language, setLanguage] = useState('en')
  const featuresRef = useRef(null)
  const profileRef = useRef(null)

  const translations = {
    en: {
      home: 'Home',
      features: 'Features',
      about: 'About Us',
      contact: 'Contact',
      login: 'Login',
      signup: 'Signup',
      dashboard: 'Dashboard',
      profile: 'Profile',
      logout: 'Logout',
      cropPrediction: 'Crop Prediction',
      weatherForecast: 'Weather Forecast',
      marketPrices: 'Market Prices',
      pestDetection: 'Pest Detection',
      soilAnalysis: 'Soil Analysis',
      yieldOptimization: 'Yield Optimization',
      irrigation: 'Irrigation Advice',
      farmManagement: 'Farm Management',
      marketplace: 'Marketplace',
      subsidies: 'Subsidies'
    },
    hi: {
      home: 'होम',
      features: 'सुविधाएं',
      about: 'हमारे बारे में',
      contact: 'संपर्क करें',
      login: 'लॉगिन',
      signup: 'साइन अप करें',
      dashboard: 'डैशबोर्ड',
      profile: 'प्रोफाइल',
      logout: 'लॉगआउट',
      cropPrediction: 'फसल पूर्वानुमान',
      weatherForecast: 'मौसम पूर्वानुमान',
      marketPrices: 'बाजार मूल्य',
      pestDetection: 'कीट पत्ता',
      soilAnalysis: 'मृदा विश्लेषण',
      yieldOptimization: 'उपज अनुकूलन',
      irrigation: 'सिंचाई सलाह',
      farmManagement: 'खेत प्रबंधन',
      marketplace: 'बाजार',
      subsidies: 'सब्सिडी'
    }
  }

  const t = translations[language] || translations.en

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') || 'en'
    setLanguage(savedLanguage)
  }, [])

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (featuresRef.current && !featuresRef.current.contains(event.target)) {
        setIsFeaturesOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setIsMenuOpen(false)
    setIsFeaturesOpen(false)
    setIsProfileOpen(false)
  }, [location])

  const handleLanguageChange = (lang) => {
    setLanguage(lang)
    localStorage.setItem('language', lang)
  }

  const handleLogout = () => {
    logout()
    navigate('/')
    setIsMenuOpen(false)
    setIsProfileOpen(false)
  }

  const isActivePath = (path) => {
    return location.pathname === path
  }

  const toggleFeaturesDropdown = () => {
    setIsFeaturesOpen(!isFeaturesOpen)
    setIsProfileOpen(false)
  }

  const toggleProfileDropdown = () => {
    setIsProfileOpen(!isProfileOpen)
    setIsFeaturesOpen(false)
  }

  return (
    <nav className="bg-white/95 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center group">
              <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-green-700 rounded-lg flex items-center justify-center text-white text-xl font-bold mr-3 group-hover:scale-110 transition-transform">
                🌾
              </div>
              <span className="text-xl font-bold text-gray-900 group-hover:text-green-600 transition-colors">
                KrishiMitra-AI
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            <Link
              to="/"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActivePath('/')
                  ? 'text-green-600 bg-green-50 shadow-sm'
                  : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
              }`}
            >
              {t.home}
            </Link>

            {/* Features Dropdown */}
            <div className="relative" ref={featuresRef}>
              <button
                onClick={toggleFeaturesDropdown}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1 ${
                  isFeaturesOpen
                    ? 'text-green-600 bg-green-50 shadow-sm'
                    : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
                }`}
              >
                {t.features}
                <FaChevronDown className={`text-xs transition-transform duration-200 ${isFeaturesOpen ? 'rotate-180' : ''}`} />
              </button>

              {isFeaturesOpen && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                  <Link
                    to="/crop-prediction"
                    className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors"
                    onClick={() => setIsFeaturesOpen(false)}
                  >
                    <span className="text-lg mr-3">🌾</span>
                    <div>
                      <div className="font-medium">{t.cropPrediction}</div>
                      <div className="text-xs text-gray-500">AI-powered predictions</div>
                    </div>
                  </Link>
                  <Link
                    to="/weather-forecast"
                    className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors"
                    onClick={() => setIsFeaturesOpen(false)}
                  >
                    <span className="text-lg mr-3">🌤️</span>
                    <div>
                      <div className="font-medium">{t.weatherForecast}</div>
                      <div className="text-xs text-gray-500">7-day predictions</div>
                    </div>
                  </Link>
                  <Link
                    to="/market-prices"
                    className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors"
                    onClick={() => setIsFeaturesOpen(false)}
                  >
                    <span className="text-lg mr-3">💰</span>
                    <div>
                      <div className="font-medium">{t.marketPrices}</div>
                      <div className="text-xs text-gray-500">Live market data</div>
                    </div>
                  </Link>
                  <Link
                    to="/pest-detection"
                    className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors"
                    onClick={() => setIsFeaturesOpen(false)}
                  >
                    <span className="text-lg mr-3">🐛</span>
                    <div>
                      <div className="font-medium">{t.pestDetection}</div>
                      <div className="text-xs text-gray-500">AI identification</div>
                    </div>
                  </Link>
                  <Link
                    to="/soil-analysis"
                    className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors"
                    onClick={() => setIsFeaturesOpen(false)}
                  >
                    <span className="text-lg mr-3">🌱</span>
                    <div>
                      <div className="font-medium">{t.soilAnalysis}</div>
                      <div className="text-xs text-gray-500">Health analysis</div>
                    </div>
                  </Link>
                  <Link
                    to="/yield-optimization"
                    className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors"
                    onClick={() => setIsFeaturesOpen(false)}
                  >
                    <span className="text-lg mr-3">📈</span>
                    <div>
                      <div className="font-medium">{t.yieldOptimization}</div>
                      <div className="text-xs text-gray-500">Data-driven insights</div>
                    </div>
                  </Link>
                  <Link
                    to="/irrigation"
                    className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors"
                    onClick={() => setIsFeaturesOpen(false)}
                  >
                    <span className="text-lg mr-3">💧</span>
                    <div>
                      <div className="font-medium">{t.irrigation}</div>
                      <div className="text-xs text-gray-500">Smart scheduling</div>
                    </div>
                  </Link>
                  <Link
                    to="/farm-management"
                    className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors"
                    onClick={() => setIsFeaturesOpen(false)}
                  >
                    <span className="text-lg mr-3">🚜</span>
                    <div>
                      <div className="font-medium">{t.farmManagement}</div>
                      <div className="text-xs text-gray-500">Complete toolkit</div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/about"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActivePath('/about')
                  ? 'text-green-600 bg-green-50 shadow-sm'
                  : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
              }`}
            >
              {t.about}
            </Link>

            <Link
              to="/contact"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActivePath('/contact')
                  ? 'text-green-600 bg-green-50 shadow-sm'
                  : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
              }`}
            >
              {t.contact}
            </Link>

            <Link
              to="/marketplace"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActivePath('/marketplace')
                  ? 'text-green-600 bg-green-50 shadow-sm'
                  : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
              }`}
            >
              {t.marketplace}
            </Link>

            <Link
              to="/subsidies"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActivePath('/subsidies')
                  ? 'text-green-600 bg-green-50 shadow-sm'
                  : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
              }`}
            >
              {t.subsidies}
            </Link>
          </div>

          {/* Right side items */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Language Selector */}
            <div className="flex items-center space-x-2 bg-gray-50 rounded-lg p-1">
              <button
                onClick={() => handleLanguageChange('en')}
                className={`px-3 py-1 text-sm rounded-md transition-all duration-200 ${
                  language === 'en'
                    ? 'bg-white text-green-600 shadow-sm font-medium'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => handleLanguageChange('hi')}
                className={`px-3 py-1 text-sm rounded-md transition-all duration-200 ${
                  language === 'hi'
                    ? 'bg-white text-green-600 shadow-sm font-medium'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                हिं
              </button>
            </div>

            {user ? (
              <div className="flex items-center space-x-3">
                <Link
                  to="/dashboard"
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActivePath('/dashboard')
                      ? 'text-green-600 bg-green-50 shadow-sm'
                      : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
                  }`}
                >
                  {t.dashboard}
                </Link>

                {/* Profile Dropdown */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={toggleProfileDropdown}
                    className="flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-700 hover:text-green-600 hover:bg-gray-50 transition-all duration-200"
                  >
                    <div className="w-8 h-8 bg-gradient-to-r from-green-600 to-green-700 rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <FaChevronDown className={`text-xs transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isProfileOpen && (
                    <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <FaUser className="mr-3 text-gray-500" />
                        <span>{t.profile}</span>
                      </Link>
                      <hr className="my-1 border-gray-100" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
                      >
                        <FaSignOutAlt className="mr-3 text-gray-500" />
                        <span>{t.logout}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-5 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  {t.login}
                </Link>
                <Link
                  to="/signup"
                  className="border border-green-600 text-green-700 px-5 py-2 rounded-lg font-medium transition-all duration-200 hover:bg-green-50"
                >
                  {t.signup}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-700 hover:text-green-600 p-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {isMenuOpen ? <FaTimes className="text-xl" /> : <FaBars className="text-xl" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white/95 backdrop-blur-md">
            <div className="px-4 pt-4 pb-6 space-y-2">
              <Link
                to="/"
                className={`block px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 ${
                  isActivePath('/') ? 'text-green-600 bg-green-50' : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {t.home}
              </Link>

              {/* Mobile Features */}
              <div className="space-y-1">
                <button
                  onClick={toggleFeaturesDropdown}
                  className="flex items-center justify-between w-full px-4 py-3 text-left text-base font-medium text-gray-700 hover:text-green-600 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  {t.features}
                  <FaChevronDown className={`text-sm transition-transform duration-200 ${isFeaturesOpen ? 'rotate-180' : ''}`} />
                </button>

                {isFeaturesOpen && (
                  <div className="ml-4 space-y-1 border-l-2 border-green-100 pl-4">
                    <Link
                      to="/crop-prediction"
                      className="flex items-center px-4 py-2 text-sm text-gray-600 hover:text-green-600 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="mr-3">🌾</span>
                      {t.cropPrediction}
                    </Link>
                    <Link
                      to="/weather-forecast"
                      className="flex items-center px-4 py-2 text-sm text-gray-600 hover:text-green-600 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="mr-3">🌤️</span>
                      {t.weatherForecast}
                    </Link>
                    <Link
                      to="/market-prices"
                      className="flex items-center px-4 py-2 text-sm text-gray-600 hover:text-green-600 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="mr-3">💰</span>
                      {t.marketPrices}
                    </Link>
                    <Link
                      to="/pest-detection"
                      className="flex items-center px-4 py-2 text-sm text-gray-600 hover:text-green-600 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="mr-3">🐛</span>
                      {t.pestDetection}
                    </Link>
                    <Link
                      to="/soil-analysis"
                      className="flex items-center px-4 py-2 text-sm text-gray-600 hover:text-green-600 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="mr-3">🌱</span>
                      {t.soilAnalysis}
                    </Link>
                    <Link
                      to="/yield-optimization"
                      className="flex items-center px-4 py-2 text-sm text-gray-600 hover:text-green-600 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="mr-3">📈</span>
                      {t.yieldOptimization}
                    </Link>
                    <Link
                      to="/irrigation"
                      className="flex items-center px-4 py-2 text-sm text-gray-600 hover:text-green-600 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="mr-3">💧</span>
                      {t.irrigation}
                    </Link>
                    <Link
                      to="/farm-management"
                      className="flex items-center px-4 py-2 text-sm text-gray-600 hover:text-green-600 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="mr-3">🚜</span>
                      {t.farmManagement}
                    </Link>
                  </div>
                )}
              </div>

              <Link
                to="/about"
                className={`block px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 ${
                  isActivePath('/about') ? 'text-green-600 bg-green-50' : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {t.about}
              </Link>
              <Link
                to="/contact"
                className={`block px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 ${
                  isActivePath('/contact') ? 'text-green-600 bg-green-50' : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {t.contact}
              </Link>
              <Link
                to="/marketplace"
                className={`block px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 ${
                  isActivePath('/marketplace') ? 'text-green-600 bg-green-50' : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {t.marketplace}
              </Link>
              <Link
                to="/subsidies"
                className={`block px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 ${
                  isActivePath('/subsidies') ? 'text-green-600 bg-green-50' : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {t.subsidies}
              </Link>
              {!user ? (
                <>
                  <Link
                    to="/login"
                    className="block px-4 py-3 rounded-lg text-base font-medium text-gray-700 hover:text-green-600 hover:bg-gray-50 transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t.login}
                  </Link>
                  <Link
                    to="/signup"
                    className="block px-4 py-3 rounded-lg text-base font-medium text-green-700 hover:text-green-600 hover:bg-green-50 transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t.signup}
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/profile"
                    className="block px-4 py-3 rounded-lg text-base font-medium text-gray-700 hover:text-green-600 hover:bg-gray-50 transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t.profile}
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout()
                      setIsMenuOpen(false)
                    }}
                    className="w-full text-left block px-4 py-3 rounded-lg text-base font-medium text-gray-700 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    {t.logout}
                  </button>
                </>
              )}

              {/* Mobile Auth */}
              {user ? (
                <div className="border-t border-gray-200 pt-4 mt-4 space-y-2">
                  <Link
                    to="/dashboard"
                    className={`block px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 ${
                      isActivePath('/dashboard') ? 'text-green-600 bg-green-50' : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t.dashboard}
                  </Link>
                  <Link
                    to="/profile"
                    className={`block px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 ${
                      isActivePath('/profile') ? 'text-green-600 bg-green-50' : 'text-gray-700 hover:text-green-600 hover:bg-gray-50'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t.profile}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-3 text-left text-base font-medium text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <FaSignOutAlt className="mr-3" />
                    {t.logout}
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="block bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-4 py-3 rounded-lg text-base font-medium text-center mt-4 transition-all duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {t.login}
                </Link>
              )}

              {/* Mobile Language Selector */}
              <div className="flex justify-center space-x-2 pt-4 border-t border-gray-200 mt-4">
                <button
                  onClick={() => handleLanguageChange('en')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    language === 'en' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  English
                </button>
                <button
                  onClick={() => handleLanguageChange('hi')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    language === 'hi' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  हिंदी
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
