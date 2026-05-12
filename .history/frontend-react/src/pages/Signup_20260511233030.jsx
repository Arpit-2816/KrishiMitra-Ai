import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const Signup = () => {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    phone_no: '',
    password: '',
    confirmPassword: ''
  })
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [language, setLanguage] = useState('en')
  const [theme, setTheme] = useState('light')

  const translations = {
    en: {
      title: 'Create Account',
      subtitle: 'Join thousands of farmers using AI for better farming',
      nameLabel: 'Full Name',
      namePlaceholder: 'Enter your full name',
      phoneLabel: 'Mobile Number',
      phonePlaceholder: 'Enter your 10-digit mobile number',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Create a strong password',
      confirmPasswordLabel: 'Confirm Password',
      confirmPasswordPlaceholder: 'Re-enter your password',
      terms: 'I agree to the Terms & Conditions',
      signUpBtn: 'Create Account',
      haveAccount: 'Already have an account?',
      signIn: 'Sign In',
      nameError: 'Please enter your full name',
      phoneError: 'Please enter a valid 10-digit mobile number',
      passwordError: 'Password must be at least 8 characters',
      confirmPasswordError: 'Passwords do not match',
      weakPassword: 'Weak',
      mediumPassword: 'Medium',
      strongPassword: 'Strong',
      success: 'Account created successfully!'
    },
    hi: {
      title: 'खाता बनाएं',
      subtitle: 'बेहतर खेती के लिए AI का उपयोग करने वाले हज़ारों किसानों से जुड़ें',
      nameLabel: 'पूरा नाम',
      namePlaceholder: 'अपना पूरा नाम दर्ज करें',
      phoneLabel: 'मोबाइल नंबर',
      phonePlaceholder: 'अपना 10-अंकीय मोबाइल नंबर दर्ज करें',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'एक मजबूत पासवर्ड बनाएं',
      confirmPasswordLabel: 'पासवर्ड की पुष्टि करें',
      confirmPasswordPlaceholder: 'पासवर्ड फिर से दर्ज करें',
      terms: 'मैं नियम और शर्तों से सहमत हूं',
      signUpBtn: 'खाता बनाएं',
      haveAccount: 'पहले से खाता है?',
      signIn: 'साइन इन करें',
      nameError: 'कृपया अपना पूरा नाम दर्ज करें',
      phoneError: 'कृपया एक वैध 10-अंकीय मोबाइल नंबर दर्ज करें',
      passwordError: 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए',
      confirmPasswordError: 'पासवर्ड मेल नहीं खा रहे',
      weakPassword: 'कमजोर',
      mediumPassword: 'मध्यम',
      strongPassword: 'मजबूत',
      success: 'खाता सफलतापूर्वक बनाया गया!'
    }
  }

  const t = translations[language] || translations.en

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') || 'en'
    const savedTheme = localStorage.getItem('theme') || 'light'
    setLanguage(savedLanguage)
    setTheme(savedTheme)
  }, [])

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  const calculatePasswordStrength = (password) => {
    let strength = 0
    if (password.length >= 8) strength += 25
    if (password.length >= 12) strength += 25
    if (/[a-z]/.test(password)) strength += 12.5
    if (/[A-Z]/.test(password)) strength += 12.5
    if (/[0-9]/.test(password)) strength += 12.5
    if (/[^a-zA-Z0-9]/.test(password)) strength += 12.5
    return Math.min(strength, 100)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value))
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.name || formData.name.trim().length < 2) {
      newErrors.name = t.nameError
    }

    if (!formData.phone_no || !/^\d{10}$/.test(formData.phone_no)) {
      newErrors.phone_no = t.phoneError
    }

    if (!formData.password || formData.password.length < 8) {
      newErrors.password = t.passwordError
    }

    if (!formData.confirmPassword || formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t.confirmPasswordError
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsLoading(true)
    
    try {
      const result = await signup(formData.name, formData.phone_no, formData.password)
      
      if (result.success) {
        alert(t.success)
        navigate('/dashboard')
      } else {
        alert(result.message || 'Registration failed')
      }
    } catch (error) {
      alert('Registration failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const getPasswordStrengthColor = () => {
    if (passwordStrength < 40) return 'bg-red-500'
    if (passwordStrength < 70) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getPasswordStrengthText = () => {
    if (passwordStrength < 40) return t.weakPassword
    if (passwordStrength < 70) return t.mediumPassword
    return t.strongPassword
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gradient-to-br from-primary-50 to-primary-100'} flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8`}>
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center items-center mb-6">
            <div className={`w-20 h-20 ${theme === 'dark' ? 'bg-primary-700' : 'bg-primary-600'} rounded-full flex items-center justify-center text-white text-3xl font-bold`}>
              🌾
            </div>
          </div>
          <h2 className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mb-2`}>
            {t.title}
          </h2>
          <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            {t.subtitle}
          </p>
        </div>

        {/* Language & Theme Selector */}
        <div className="flex justify-between items-center">
          <div className="flex space-x-2">
            <button
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                language === 'en' 
                  ? 'bg-primary-600 text-white' 
                  : theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setLanguage('hi')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                language === 'hi' 
                  ? 'bg-primary-600 text-white' 
                  : theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'
              }`}
            >
              हिंदी
            </button>
          </div>
          
          <button
            onClick={() => {
              const newTheme = theme === 'light' ? 'dark' : 'light'
              setTheme(newTheme)
              localStorage.setItem('theme', newTheme)
            }}
            className={`p-2 rounded-lg transition-colors ${
              theme === 'dark' ? 'bg-gray-700 text-yellow-400' : 'bg-gray-200 text-gray-700'
            }`}
          >
            {theme === 'dark' ? '🌞' : '🌙'}
          </button>
        </div>

        {/* Signup Form */}
        <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-xl rounded-xl p-8`}>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div>
              <label htmlFor="name" className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'} mb-2`}>
                {t.nameLabel}
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder={t.namePlaceholder}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                  errors.name 
                    ? 'border-red-500 focus:ring-red-500' 
                    : theme === 'dark' ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300'
                }`}
              />
              {errors.name && (
                <p className="mt-2 text-sm text-red-600">
                  {errors.name}
                </p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="phone_no" className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'} mb-2`}>
                {t.phoneLabel}
              </label>
              <input
                type="tel"
                id="phone_no"
                name="phone_no"
                value={formData.phone_no}
                onChange={handleInputChange}
                placeholder={t.phonePlaceholder}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                  errors.phone_no 
                    ? 'border-red-500 focus:ring-red-500' 
                    : theme === 'dark' ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300'
                }`}
                maxLength={10}
              />
              {errors.phone_no && (
                <p className="mt-2 text-sm text-red-600">
                  {errors.phone_no}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'} mb-2`}>
                {t.passwordLabel}
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder={t.passwordPlaceholder}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                  errors.password 
                    ? 'border-red-500 focus:ring-red-500' 
                    : theme === 'dark' ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300'
                }`}
              />
              {errors.password && (
                <p className="mt-2 text-sm text-red-600">
                  {errors.password}
                </p>
              )}
              
              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="mt-2">
                  <div className="flex justify-between items-center mb-1">
                    <span className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      Password Strength
                    </span>
                    <span className={`text-xs font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      {getPasswordStrengthText()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${getPasswordStrengthColor()}`}
                      style={{ width: `${passwordStrength}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'} mb-2`}>
                {t.confirmPasswordLabel}
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                placeholder={t.confirmPasswordPlaceholder}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                  errors.confirmPassword 
                    ? 'border-red-500 focus:ring-red-500' 
                    : theme === 'dark' ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300'
                }`}
              />
              {errors.confirmPassword && (
                <p className="mt-2 text-sm text-red-600">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Terms & Conditions */}
            <div className="flex items-center">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label htmlFor="terms" className={`ml-2 block text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                {t.terms}
              </label>
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating Account...
                  </>
                ) : (
                  t.signUpBtn
                )}
              </button>
            </div>
          </form>

          {/* Sign In Link */}
          <div className="mt-6 text-center">
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              {t.haveAccount}{' '}
              <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
                {t.signIn}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Signup
