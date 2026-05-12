import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const Navbar = () => {

  const { user, logout } = useAuth()

  const navigate = useNavigate()

  const location = useLocation()

  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const [isFeaturesOpen, setIsFeaturesOpen] =
    useState(false)

  const [language, setLanguage] = useState('en')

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
      yieldOptimization:
        'Yield Optimization',
      irrigation:
        'Irrigation Advice',
      farmManagement:
        'Farm Management'
    },

    hi: {
      home: 'होम',
      features: 'सुविधाएं',
      about: 'हमारे बारे में',
      contact: 'संपर्क करें',
      login: 'लॉगिन',
      signup: 'साइनअप',
      dashboard: 'डैशबोर्ड',
      profile: 'प्रोफाइल',
      logout: 'लॉगआउट',
      cropPrediction:
        'फसल पूर्वानुमान',
      weatherForecast:
        'मौसम पूर्वानुमान',
      marketPrices:
        'बाजार मूल्य',
      pestDetection:
        'कीट पत्ता',
      soilAnalysis:
        'मृदा विश्लेषण',
      yieldOptimization:
        'उपज अनुकूलन',
      irrigation:
        'सिंचाई सलाह',
      farmManagement:
        'खेत प्रबंधन'
    }

  }

  const t =
    translations[language] ||
    translations.en

  useEffect(() => {

    const savedLanguage =
      localStorage.getItem('language') ||
      'en'

    setLanguage(savedLanguage)

  }, [])

  const handleLanguageChange = (
    lang
  ) => {

    setLanguage(lang)

    localStorage.setItem(
      'language',
      lang
    )

  }

  const handleLogout = () => {

    logout()

    navigate('/')

    setIsMenuOpen(false)

  }

  const isActivePath = (path) => {
    return location.pathname === path
  }

  return (

    <nav className="bg-white shadow-lg sticky top-0 z-50">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex justify-between h-16">

          {/* Logo */}

          <div className="flex items-center">

            <Link
              to="/"
              className="flex items-center"
            >

              <span className="text-2xl font-bold text-primary-600">
                🌾 KrishiMitra AI
              </span>

            </Link>

          </div>

          {/* Desktop Navigation */}

          <div className="hidden md:flex items-center space-x-8">

            <Link
              to="/"
              className={`text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActivePath('/')
                  ? 'text-primary-600 bg-primary-50'
                  : ''
              }`}
            >
              {t.home}
            </Link>

            {/* Features Dropdown */}

            <div className="relative">

              <button
                onMouseEnter={() =>
                  setIsFeaturesOpen(true)
                }
                onMouseLeave={() =>
                  setIsFeaturesOpen(false)
                }
                className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center"
              >

                {t.features}

                <svg
                  className="ml-1 h-4 w-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >

                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />

                </svg>

              </button>

            </div>

            <Link
              to="/about"
              className={`text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActivePath('/about')
                  ? 'text-primary-600 bg-primary-50'
                  : ''
              }`}
            >
              {t.about}
            </Link>

            <Link
              to="/contact"
              className={`text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActivePath('/contact')
                  ? 'text-primary-600 bg-primary-50'
                  : ''
              }`}
            >
              {t.contact}
            </Link>

          </div>

          {/* Right Side */}

          <div className="hidden md:flex items-center space-x-4">

            {/* Language */}

            <div className="flex items-center space-x-2">

              <button
                onClick={() =>
                  handleLanguageChange('en')
                }
                className={`px-3 py-1 text-sm rounded-md transition-colors ${
                  language === 'en'
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                EN
              </button>

              <button
                onClick={() =>
                  handleLanguageChange('hi')
                }
                className={`px-3 py-1 text-sm rounded-md transition-colors ${
                  language === 'hi'
                    ? 'bg-primary-100 text-primary-700'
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
                  className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  {t.dashboard}
                </Link>

                <Link
                  to="/profile"
                  className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  {t.profile}
                </Link>

                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-red-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  {t.logout}
                </button>

              </div>

            ) : (

              <div className="flex items-center gap-3">

                <Link
                  to="/login"
                  className="text-primary-600 hover:text-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  {t.login}
                </Link>

                <Link
                  to="/signup"
                  className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  {t.signup}
                </Link>

              </div>

            )}

          </div>

          {/* Mobile Menu Button */}

          <div className="md:hidden flex items-center">

            <button
              onClick={() =>
                setIsMenuOpen(!isMenuOpen)
              }
              className="text-gray-700 hover:text-primary-600 p-2"
            >

              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >

                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />

              </svg>

            </button>

          </div>

        </div>

        {/* Mobile Menu */}

        {isMenuOpen && (

          <div className="md:hidden border-t border-gray-200 py-4 space-y-2">

            <Link
              to="/"
              className="block px-4 py-2 text-gray-700 hover:text-primary-600"
              onClick={() =>
                setIsMenuOpen(false)
              }
            >
              {t.home}
            </Link>

            <Link
              to="/about"
              className="block px-4 py-2 text-gray-700 hover:text-primary-600"
              onClick={() =>
                setIsMenuOpen(false)
              }
            >
              {t.about}
            </Link>

            <Link
              to="/contact"
              className="block px-4 py-2 text-gray-700 hover:text-primary-600"
              onClick={() =>
                setIsMenuOpen(false)
              }
            >
              {t.contact}
            </Link>

            {user ? (

              <>

                <Link
                  to="/dashboard"
                  className="block px-4 py-2 text-gray-700 hover:text-primary-600"
                  onClick={() =>
                    setIsMenuOpen(false)
                  }
                >
                  {t.dashboard}
                </Link>

                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-red-600"
                >
                  {t.logout}
                </button>

              </>

            ) : (

              <div className="space-y-2 px-4 pt-2">

                <Link
                  to="/login"
                  className="border border-primary-600 text-primary-600 hover:bg-primary-50 block px-3 py-2 rounded-md text-base font-medium"
                  onClick={() =>
                    setIsMenuOpen(false)
                  }
                >
                  {t.login}
                </Link>

                <Link
                  to="/signup"
                  className="bg-primary-600 hover:bg-primary-700 text-white block px-3 py-2 rounded-md text-base font-medium"
                  onClick={() =>
                    setIsMenuOpen(false)
                  }
                >
                  {t.signup}
                </Link>

              </div>

            )}

          </div>

        )}

      </div>

    </nav>
  )
}

export default Navbar