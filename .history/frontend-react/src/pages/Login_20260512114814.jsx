import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const Login = () => {

  const { login } = useAuth()

  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    phone_no: '',
    password: ''
  })

  const [errors, setErrors] = useState({})

  const [isLoading, setIsLoading] = useState(false)

  const [language, setLanguage] = useState('en')

  const translations = {

    en: {
      title: 'Login to KrishiMitra AI',
      subtitle: 'Access your farming dashboard and AI tools',

      phoneLabel: 'Mobile Number',

      phonePlaceholder:
        'Enter mobile number (+919876543210)',

      passwordLabel: 'Password',

      passwordPlaceholder:
        'Enter your password',

      rememberMe: 'Remember me',

      forgotPassword: 'Forgot Password?',

      loginBtn: 'Sign In',

      noAccount:
        "Don't have an account?",

      signUp: 'Create an account',

      phoneError:
        'Please enter a valid Indian mobile number',

      passwordError:
        'Password must be at least 6 characters',

      loginSuccess:
        'Login successful! Redirecting...',

      loginError:
        'Invalid credentials. Please try again.'
    },

    hi: {
      title: 'कृषिमित्रा AI में लॉगिन करें',

      subtitle:
        'अपना खेती डैशबोर्ड और AI उपकरणों तक पहुंचें',

      phoneLabel: 'मोबाइल नंबर',

      phonePlaceholder:
        'अपना मोबाइल नंबर दर्ज करें (+919876543210)',

      passwordLabel: 'पासवर्ड',

      passwordPlaceholder:
        'अपना पासवर्ड दर्ज करें',

      rememberMe: 'मुझे याद रखें',

      forgotPassword: 'पासवर्ड भूल गए?',

      loginBtn: 'साइन इन करें',

      noAccount: 'खाता नहीं है?',

      signUp: 'खाता बनाएं',

      phoneError:
        'कृपया एक वैध भारतीय मोबाइल नंबर दर्ज करें',

      passwordError:
        'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए',

      loginSuccess:
        'लॉगिन सफल! रीडायरेक्ट कर रहे हैं...',

      loginError:
        'अमान्य क्रेडेंशियल्स। कृपया फिर से कोशिश करें।'
    }

  }

  const t = translations[language] || translations.en

  useEffect(() => {

    const savedLanguage =
      localStorage.getItem('language') || 'en'

    setLanguage(savedLanguage)

  }, [])

  const validateForm = () => {

    const newErrors = {}

    if (
      !formData.phone_no ||
      !/^(\+91)?[6-9]\d{9}$/.test(
        formData.phone_no
      )
    ) {

      newErrors.phone_no = t.phoneError

    }

    if (
      !formData.password ||
      formData.password.length < 6
    ) {

      newErrors.password = t.passwordError

    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (e) => {

    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))

    if (errors[name]) {

      setErrors((prev) => ({
        ...prev,
        [name]: ''
      }))

    }
  }

  const handleSubmit = async (e) => {

    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsLoading(true)

    try {

      const result = await login(
        formData.phone_no,
        formData.password
      )

      if (result.success) {

        alert(t.loginSuccess)

        setTimeout(() => {
          navigate('/dashboard')
        }, 1000)

      } else {

        alert(
          result.message || t.loginError
        )

      }

    } catch (error) {

      alert(t.loginError)

    } finally {

      setIsLoading(false)

    }
  }

  return (

    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">

      <div className="max-w-md w-full space-y-8">

        {/* Header */}

        <div className="text-center">

          <div className="flex justify-center items-center mb-6">

            <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
              🌾
            </div>

          </div>

          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {t.title}
          </h2>

          <p className="text-gray-600">
            {t.subtitle}
          </p>

        </div>

        {/* Language Selector */}

        <div className="flex justify-center space-x-2">

          <button
            onClick={() => setLanguage('en')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              language === 'en'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            English
          </button>

          <button
            onClick={() => setLanguage('hi')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              language === 'hi'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            हिंदी
          </button>

        </div>

        {/* Login Form */}

        <div className="bg-white shadow-xl rounded-xl p-8">

          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            {/* Phone */}

            <div>

              <label
                htmlFor="phone_no"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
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
                    : 'border-gray-300'
                }`}
                maxLength={13}
              />

              {errors.phone_no && (

                <p className="mt-2 text-sm text-red-600">
                  {errors.phone_no}
                </p>

              )}

            </div>

            {/* Password */}

            <div>

              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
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
                    : 'border-gray-300'
                }`}
              />

              {errors.password && (

                <p className="mt-2 text-sm text-red-600">
                  {errors.password}
                </p>

              )}

            </div>

            {/* Remember & Forgot */}

            <div className="flex items-center justify-between">

              <div className="flex items-center">

                <input
                  id="remember"
                  name="remember"
                  type="checkbox"
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />

                <label
                  htmlFor="remember"
                  className="ml-2 block text-sm text-gray-700"
                >
                  {t.rememberMe}
                </label>

              </div>

              <div className="text-sm">

                <Link
                  to="/forgot-password"
                  className="font-medium text-primary-600 hover:text-primary-500"
                >
                  {t.forgotPassword}
                </Link>

              </div>

            </div>

            {/* Submit */}

            <div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >

                {isLoading ? (

                  <>
                    Signing in...
                  </>

                ) : (

                  <>
                    <i className="fas fa-tractor mr-2"></i>
                    {t.loginBtn}
                  </>

                )}

              </button>

            </div>

          </form>

          {/* Signup */}

          <div className="mt-6 text-center">

            <p className="text-sm text-gray-600">

              {t.noAccount}{' '}

              <Link
                to="/signup"
                className="font-medium text-primary-600 hover:text-primary-500"
              >
                {t.signUp}
              </Link>

            </p>

          </div>

        </div>

      </div>

    </div>
  )
}

export default Login