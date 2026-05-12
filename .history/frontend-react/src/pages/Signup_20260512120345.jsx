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
    confirmPassword: '',
    state: '',
    district: '',
    ward: ''
  })

  const [errors, setErrors] = useState({})

  const [isLoading, setIsLoading] =
    useState(false)

  const [passwordStrength, setPasswordStrength] =
    useState(0)

  const [language, setLanguage] =
    useState('en')

  const [theme, setTheme] =
    useState('light')

  const translations = {

    en: {
      title: 'Create Account',

      subtitle:
        'Join thousands of farmers using AI for better farming',

      nameLabel: 'Full Name',

      namePlaceholder:
        'Enter your full name',

      phoneLabel: 'Mobile Number',

      phonePlaceholder:
        'Enter mobile number (+919876543210)',

      passwordLabel: 'Password',

      passwordPlaceholder:
        'Create a strong password',

      confirmPasswordLabel:
        'Confirm Password',

      confirmPasswordPlaceholder:
        'Re-enter your password',

      stateLabel: 'State',

      districtLabel: 'District',

      wardLabel: 'Ward',

      statePlaceholder:
        'Enter State',

      districtPlaceholder:
        'Enter District',

      wardPlaceholder:
        'Enter Ward',

      signUpBtn: 'Create Account',

      haveAccount:
        'Already have an account?',

      signIn: 'Sign In',

      nameError:
        'Please enter your full name',

      phoneError:
        'Please enter a valid Indian mobile number',

      passwordError:
        'Password must be at least 6 characters',

      confirmPasswordError:
        'Passwords do not match',

      stateError:
        'Please enter state',

      districtError:
        'Please enter district',

      wardError:
        'Please enter ward',

      success:
        'Account created successfully!'
    },

    hi: {
      title: 'खाता बनाएं',

      subtitle:
        'बेहतर खेती के लिए AI का उपयोग करने वाले हज़ारों किसानों से जुड़ें',

      nameLabel: 'पूरा नाम',

      namePlaceholder:
        'अपना पूरा नाम दर्ज करें',

      phoneLabel: 'मोबाइल नंबर',

      phonePlaceholder:
        'अपना मोबाइल नंबर दर्ज करें (+919876543210)',

      passwordLabel: 'पासवर्ड',

      passwordPlaceholder:
        'एक मजबूत पासवर्ड बनाएं',

      confirmPasswordLabel:
        'पासवर्ड की पुष्टि करें',

      confirmPasswordPlaceholder:
        'पासवर्ड फिर से दर्ज करें',

      stateLabel: 'राज्य',

      districtLabel: 'जिला',

      wardLabel: 'वार्ड',

      statePlaceholder:
        'राज्य दर्ज करें',

      districtPlaceholder:
        'जिला दर्ज करें',

      wardPlaceholder:
        'वार्ड दर्ज करें',

      signUpBtn: 'खाता बनाएं',

      haveAccount:
        'पहले से खाता है?',

      signIn: 'साइन इन करें',

      nameError:
        'कृपया अपना पूरा नाम दर्ज करें',

      phoneError:
        'कृपया एक वैध भारतीय मोबाइल नंबर दर्ज करें',

      passwordError:
        'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए',

      confirmPasswordError:
        'पासवर्ड मेल नहीं खा रहे',

      stateError:
        'कृपया राज्य दर्ज करें',

      districtError:
        'कृपया जिला दर्ज करें',

      wardError:
        'कृपया वार्ड दर्ज करें',

      success:
        'खाता सफलतापूर्वक बनाया गया!'
    }

  }

  const t =
    translations[language] ||
    translations.en

  useEffect(() => {

    const savedLanguage =
      localStorage.getItem('language') ||
      'en'

    const savedTheme =
      localStorage.getItem('theme') ||
      'light'

    setLanguage(savedLanguage)

    setTheme(savedTheme)

  }, [])

  useEffect(() => {

    if (theme === 'dark') {

      document.documentElement.classList.add(
        'dark'
      )

    } else {

      document.documentElement.classList.remove(
        'dark'
      )

    }

  }, [theme])

  const calculatePasswordStrength = (
    password
  ) => {

    let strength = 0

    if (password.length >= 6)
      strength += 25

    if (password.length >= 12)
      strength += 25

    if (/[a-z]/.test(password))
      strength += 12.5

    if (/[A-Z]/.test(password))
      strength += 12.5

    if (/[0-9]/.test(password))
      strength += 12.5

    if (/[^a-zA-Z0-9]/.test(password))
      strength += 12.5

    return Math.min(strength, 100)
  }

  const handleInputChange = (e) => {

    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))

    if (name === 'password') {

      setPasswordStrength(
        calculatePasswordStrength(value)
      )

    }

    if (errors[name]) {

      setErrors((prev) => ({
        ...prev,
        [name]: ''
      }))

    }

  }

  const validateForm = () => {

    const newErrors = {}

    if (
      !formData.name ||
      formData.name.trim().length < 2
    ) {

      newErrors.name = t.nameError

    }

    if (
      !formData.phone_no ||
      !/^(\+91)?[6-9]\d{9}$/.test(
        formData.phone_no
      )
    ) {

      newErrors.phone_no =
        t.phoneError

    }

    if (
      !formData.password ||
      formData.password.length < 6
    ) {

      newErrors.password =
        t.passwordError

    }

    if (
      !formData.confirmPassword ||
      formData.password !==
        formData.confirmPassword
    ) {

      newErrors.confirmPassword =
        t.confirmPasswordError

    }

    if (!formData.state) {

      newErrors.state =
        t.stateError

    }

    if (!formData.district) {

      newErrors.district =
        t.districtError

    }

    if (!formData.ward) {

      newErrors.ward =
        t.wardError

    }

    setErrors(newErrors)

    return (
      Object.keys(newErrors).length === 0
    )

  }

  const handleSubmit = async (e) => {

    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsLoading(true)

    try {

      const result = await signup(
        formData.name,
        formData.phone_no,
        formData.password,
        formData.state,
        formData.district,
        formData.ward
      )

      if (result.success) {

        alert(t.success)

        navigate('/dashboard')

      } else {

        alert(
          result.message ||
            'Registration failed'
        )

      }

    } catch (error) {

      alert(
        'Registration failed. Please try again.'
      )

    } finally {

      setIsLoading(false)

    }

  }

  return (

    <div
      className={`min-h-screen ${
        theme === 'dark'
          ? 'bg-gray-900'
          : 'bg-gradient-to-br from-primary-50 to-primary-100'
      } flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8`}
    >

      <div className="max-w-md w-full space-y-8">

        <div className="text-center">

          <h2
            className={`text-3xl font-bold ${
              theme === 'dark'
                ? 'text-white'
                : 'text-gray-900'
            }`}
          >
            {t.title}
          </h2>

          <p
            className={`mt-2 ${
              theme === 'dark'
                ? 'text-gray-300'
                : 'text-gray-600'
            }`}
          >
            {t.subtitle}
          </p>

        </div>

        <div
          className={`${
            theme === 'dark'
              ? 'bg-gray-800'
              : 'bg-white'
          } shadow-xl rounded-xl p-8`}
        >

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder={t.namePlaceholder}
              className="w-full px-4 py-3 border rounded-lg"
            />

            <input
              type="tel"
              name="phone_no"
              value={formData.phone_no}
              onChange={handleInputChange}
              placeholder={t.phonePlaceholder}
              className="w-full px-4 py-3 border rounded-lg"
              maxLength={13}
            />

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder={t.passwordPlaceholder}
              className="w-full px-4 py-3 border rounded-lg"
            />

            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              placeholder={
                t.confirmPasswordPlaceholder
              }
              className="w-full px-4 py-3 border rounded-lg"
            />

            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleInputChange}
              placeholder={t.statePlaceholder}
              className="w-full px-4 py-3 border rounded-lg"
            />

            <input
              type="text"
              name="district"
              value={formData.district}
              onChange={handleInputChange}
              placeholder={t.districtPlaceholder}
              className="w-full px-4 py-3 border rounded-lg"
            />

            <input
              type="text"
              name="ward"
              value={formData.ward}
              onChange={handleInputChange}
              placeholder={t.wardPlaceholder}
              className="w-full px-4 py-3 border rounded-lg"
            />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-lg text-white bg-primary-600 hover:bg-primary-700 transition-all"
            >

              {isLoading
                ? 'Creating Account...'
                : t.signUpBtn}

            </button>

          </form>

          <div className="mt-6 text-center">

            <p
              className={`text-sm ${
                theme === 'dark'
                  ? 'text-gray-300'
                  : 'text-gray-600'
              }`}
            >

              {t.haveAccount}{' '}

              <Link
                to="/login"
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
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