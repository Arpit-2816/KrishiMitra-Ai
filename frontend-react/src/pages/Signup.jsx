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

  const [isLoading, setIsLoading] = useState(false)

  const [passwordStrength, setPasswordStrength] = useState(0)

  const [language, setLanguage] = useState('en')

  const [theme, setTheme] = useState('light')

  const [states, setStates] = useState([])
  const [districts, setDistricts] = useState([])
  const [wards, setWards] = useState([])
  const [loadingStates, setLoadingStates] = useState(false)
  const [loadingDistricts, setLoadingDistricts] = useState(false)
  const [loadingWards, setLoadingWards] = useState(false)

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

      terms:
        'I agree to the Terms & Conditions',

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

      stateLabel: 'State',

      statePlaceholder: 'Enter your state',

      districtLabel: 'District',

      districtPlaceholder:
        'Enter your district',

      wardLabel: 'Ward/Area',

      wardPlaceholder:
        'Enter your ward or area',

      stateError: 'Please enter your state',

      districtError:
        'Please enter your district',

      wardError:
        'Please enter your ward or area',

      weakPassword: 'Weak',

      mediumPassword: 'Medium',

      strongPassword: 'Strong',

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

      terms:
        'मैं नियम और शर्तों से सहमत हूं',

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

      stateLabel: 'राज्य',

      statePlaceholder:
        'अपना राज्य दर्ज करें',

      districtLabel: 'जिला',

      districtPlaceholder:
        'अपना जिला दर्ज करें',

      wardLabel: 'वार्ड/क्षेत्र',

      wardPlaceholder:
        'अपना वार्ड या क्षेत्र दर्ज करें',

      stateError:
        'कृपया अपना राज्य दर्ज करें',

      districtError:
        'कृपया अपना जिला दर्ज करें',

      wardError:
        'कृपया अपना वार्ड या क्षेत्र दर्ज करें',

      weakPassword: 'कमजोर',

      mediumPassword: 'मध्यम',

      strongPassword: 'मजबूत',

      success:
        'खाता सफलतापूर्वक बनाया गया!'
    }

  }

  const t = translations[language] || translations.en

  useEffect(() => {

    const savedLanguage =
      localStorage.getItem('language') || 'en'

    const savedTheme =
      localStorage.getItem('theme') || 'light'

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

  // Fetch states on component mount
  useEffect(() => {
    const fetchStates = async () => {
      setLoadingStates(true)
      try {
        const response = await fetch('/api/locations/states')
        const data = await response.json()
        if (data.success) {
          setStates(data.data.states)
        }
      } catch (error) {
        console.error('Error fetching states:', error)
      } finally {
        setLoadingStates(false)
      }
    }
    fetchStates()
  }, [])

  // Fetch districts when state changes
  useEffect(() => {
    if (formData.state) {
      const fetchDistricts = async () => {
        setLoadingDistricts(true)
        try {
          const response = await fetch(`/api/locations/districts/${formData.state}`)
          const data = await response.json()
          if (data.success) {
            setDistricts(data.data.districts)
          }
        } catch (error) {
          console.error('Error fetching districts:', error)
        } finally {
          setLoadingDistricts(false)
        }
      }
      fetchDistricts()
      // Reset district and ward when state changes
      setFormData(prev => ({ ...prev, district: '', ward: '' }))
      setDistricts([])
      setWards([])
    }
  }, [formData.state])

  // Fetch wards when district changes
  useEffect(() => {
    if (formData.district) {
      const fetchWards = async () => {
        setLoadingWards(true)
        try {
          const response = await fetch(`/api/locations/wards/${formData.district}`)
          const data = await response.json()
          if (data.success) {
            setWards(data.data.wards)
          }
        } catch (error) {
          console.error('Error fetching wards:', error)
        } finally {
          setLoadingWards(false)
        }
      }
      fetchWards()
      // Reset ward when district changes
      setFormData(prev => ({ ...prev, ward: '' }))
      setWards([])
    }
  }, [formData.district])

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

    if (
      !formData.state ||
      formData.state.trim().length === 0
    ) {

      newErrors.state = t.stateError

    }

    if (
      !formData.district ||
      formData.district.trim().length === 0
    ) {

      newErrors.district =
        t.districtError

    }

    if (
      !formData.ward ||
      formData.ward.trim().length === 0
    ) {

      newErrors.ward = t.wardError

    }

    setErrors(newErrors)

    return (
      Object.keys(newErrors).length === 0
    )
  }

  const handleSubmit = async (e) => {

    e.preventDefault()

    if (!validateForm()) {
      console.log('Validation errors:', errors)
      return
    }

    setIsLoading(true)

    try {

      console.log('Attempting signup with:', {
        name: formData.name,
        phone_no: formData.phone_no,
        state: formData.state,
        district: formData.district,
        ward: formData.ward,
        password: '***'
      })

      const result = await signup(
        formData.name,
        formData.phone_no,
        formData.password,
        formData.state,
        formData.district,
        formData.ward
      )

      console.log('Signup result:', result)

      if (result.success) {

        console.log('Signup successful')

        alert(t.success)

        navigate('/dashboard')

      } else {

        console.error('Signup failed:', result.message)

        alert(
          result.message ||
            'Registration failed'
        )

      }

    } catch (error) {

      console.error('Signup error:', error)

      alert(
        'Registration failed. Please try again.'
      )

    } finally {

      setIsLoading(false)

    }
  }

  const getPasswordStrengthColor = () => {

    if (passwordStrength < 40)
      return 'bg-red-500'

    if (passwordStrength < 70)
      return 'bg-yellow-500'

    return 'bg-green-500'
  }

  const getPasswordStrengthText = () => {

    if (passwordStrength < 40)
      return t.weakPassword

    if (passwordStrength < 70)
      return t.mediumPassword

    return t.strongPassword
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

          <div className="flex justify-center items-center mb-6">

            <div
              className={`w-20 h-20 ${
                theme === 'dark'
                  ? 'bg-primary-700'
                  : 'bg-primary-600'
              } rounded-full flex items-center justify-center text-white text-3xl font-bold`}
            >
              🌾
            </div>

          </div>

          <h2
            className={`text-3xl font-bold ${
              theme === 'dark'
                ? 'text-white'
                : 'text-gray-900'
            } mb-2`}
          >
            {t.title}
          </h2>

          <p
            className={`${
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
            className="space-y-6"
          >

            <div>

              <label
                htmlFor="name"
                className={`block text-sm font-medium ${
                  theme === 'dark'
                    ? 'text-gray-200'
                    : 'text-gray-700'
                } mb-2`}
              >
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
                    : theme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-white'
                    : 'border-gray-300'
                }`}
              />

            </div>

            <div>

              <label
                htmlFor="phone_no"
                className={`block text-sm font-medium ${
                  theme === 'dark'
                    ? 'text-gray-200'
                    : 'text-gray-700'
                } mb-2`}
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
                    : theme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-white'
                    : 'border-gray-300'
                }`}
                maxLength={13}
              />

            </div>

            <div>

              <label
                htmlFor="password"
                className={`block text-sm font-medium ${
                  theme === 'dark'
                    ? 'text-gray-200'
                    : 'text-gray-700'
                } mb-2`}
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
                    : theme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-white'
                    : 'border-gray-300'
                }`}
              />

            </div>

            <div>

              <label
                htmlFor="confirmPassword"
                className={`block text-sm font-medium ${
                  theme === 'dark'
                    ? 'text-gray-200'
                    : 'text-gray-700'
                } mb-2`}
              >
                {t.confirmPasswordLabel}
              </label>

              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                placeholder={
                  t.confirmPasswordPlaceholder
                }
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                  errors.confirmPassword
                    ? 'border-red-500 focus:ring-red-500'
                    : theme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-white'
                    : 'border-gray-300'
                }`}
              />

            </div>

            <div>

              <label
                htmlFor="state"
                className={`block text-sm font-medium ${
                  theme === 'dark'
                    ? 'text-gray-200'
                    : 'text-gray-700'
                } mb-2`}
              >
                {t.stateLabel}
              </label>

              <select
                id="state"
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                disabled={loadingStates}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                  errors.state
                    ? 'border-red-500 focus:ring-red-500'
                    : theme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-white'
                    : 'border-gray-300'
                }`}
              >
                <option value="">
                  {loadingStates ? 'Loading states...' : t.statePlaceholder}
                </option>
                {states.map((state) => (
                  <option key={state._id} value={state._id}>
                    {state.name}
                  </option>
                ))}
              </select>

              {errors.state && (
                <p className="mt-1 text-sm text-red-500">{errors.state}</p>
              )}

            </div>

            <div>

              <label
                htmlFor="district"
                className={`block text-sm font-medium ${
                  theme === 'dark'
                    ? 'text-gray-200'
                    : 'text-gray-700'
                } mb-2`}
              >
                {t.districtLabel}
              </label>

              <select
                id="district"
                name="district"
                value={formData.district}
                onChange={handleInputChange}
                disabled={loadingDistricts || !formData.state}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                  errors.district
                    ? 'border-red-500 focus:ring-red-500'
                    : theme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-white'
                    : 'border-gray-300'
                }`}
              >
                <option value="">
                  {loadingDistricts
                    ? 'Loading districts...'
                    : !formData.state
                    ? 'Select a state first'
                    : t.districtPlaceholder}
                </option>
                {districts.length === 0 && formData.state && !loadingDistricts && (
                  <option value="" disabled>
                    No districts available for this state
                  </option>
                )}
                {districts.map((district) => (
                  <option key={district._id} value={district._id}>
                    {district.name}
                  </option>
                ))}
              </select>

              {errors.district && (
                <p className="mt-1 text-sm text-red-500">{errors.district}</p>
              )}

            </div>

            <div>

              <label
                htmlFor="ward"
                className={`block text-sm font-medium ${
                  theme === 'dark'
                    ? 'text-gray-200'
                    : 'text-gray-700'
                } mb-2`}
              >
                {t.wardLabel}
              </label>

              <select
                id="ward"
                name="ward"
                value={formData.ward}
                onChange={handleInputChange}
                disabled={loadingWards || !formData.district}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                  errors.ward
                    ? 'border-red-500 focus:ring-red-500'
                    : theme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-white'
                    : 'border-gray-300'
                }`}
              >
                <option value="">
                  {loadingWards
                    ? 'Loading wards...'
                    : !formData.district
                    ? 'Select a district first'
                    : t.wardPlaceholder}
                </option>
                {wards.length === 0 && formData.district && !loadingWards && (
                  <option value="" disabled>
                    No wards available for this district
                  </option>
                )}
                {wards.map((ward) => (
                  <option key={ward._id} value={ward._id}>
                    {ward.name} ({ward.type})
                  </option>
                ))}
              </select>

              {errors.ward && (
                <p className="mt-1 text-sm text-red-500">{errors.ward}</p>
              )}

            </div>

            <div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-3 px-4 rounded-lg text-white bg-primary-600 hover:bg-primary-700 transition-all"
              >

                {isLoading
                  ? 'Creating Account...'
                  : t.signUpBtn}

              </button>

            </div>

          </form>

        </div>

      </div>

    </div>
  )
}

export default Signup