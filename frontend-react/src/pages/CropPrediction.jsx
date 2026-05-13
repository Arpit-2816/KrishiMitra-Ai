import React, { useState, useEffect, useRef } from 'react'

const CropPrediction = () => {
  const [formData, setFormData] = useState({
    farmerId: '',
    state: '',
    district: '',
    block: '',
    village: '',
    farmArea: '',
    pastCrop: '',
    pastYield: ''
  })
  const [errors, setErrors] = useState({})
  const [isListening, setIsListening] = useState(false)
  const [predictions, setPredictions] = useState([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const recognitionRef = useRef(null)

  // Location data states
  const [states, setStates] = useState([])
  const [districts, setDistricts] = useState([])
  const [wards, setWards] = useState([])
  const [loadingStates, setLoadingStates] = useState(false)
  const [loadingDistricts, setLoadingDistricts] = useState(false)
  const [loadingWards, setLoadingWards] = useState(false)
  const [locationHint, setLocationHint] = useState(null)
  const [locationError, setLocationError] = useState('')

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

  const fetchDistricts = async (stateId) => {
    if (!stateId) return
    setLoadingDistricts(true)
    try {
      const response = await fetch(`/api/locations/districts/${stateId}`)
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

  const fetchWards = async (districtId) => {
    if (!districtId) return
    setLoadingWards(true)
    try {
      const response = await fetch(`/api/locations/wards/${districtId}`)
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

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.')
      return
    }

    setLocationError('Detecting your location...')

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const response = await fetch(
            `/api/locations/coordinates?latitude=${position.coords.latitude}&longitude=${position.coords.longitude}`
          )
          const data = await response.json()

          if (data.success) {
            setLocationHint({
              stateId: data.data.state._id,
              districtId: data.data.district._id,
              locationLabel: `${data.data.district.name}, ${data.data.state.name}`,
              coords: `${position.coords.latitude.toFixed(3)}, ${position.coords.longitude.toFixed(3)}`
            })
            setLocationError('Location detected successfully.')
          } else {
            setLocationError(data.message || 'Unable to determine your location.')
          }
        } catch (error) {
          console.error('Error detecting location:', error)
          setLocationError('Unable to determine your location. Please try again.')
        }
      },
      (error) => {
        console.error('Geolocation error:', error)
        setLocationError('Permission denied or location unavailable.')
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 60000
      }
    )
  }

  useEffect(() => {
    fetchStates()
    detectLocation()
  }, [])

  useEffect(() => {
    if (formData.state) {
      fetchDistricts(formData.state)
      setFormData((prev) => ({ ...prev, district: '', block: '', village: '' }))
      setDistricts([])
      setWards([])
    }
  }, [formData.state])

  useEffect(() => {
    if (formData.district) {
      fetchWards(formData.district)
      setFormData((prev) => ({ ...prev, block: '', village: '' }))
      setWards([])
    }
  }, [formData.district])

  useEffect(() => {
    if (!formData.state && locationHint?.stateId && states.length > 0) {
      setFormData((prev) => ({
        ...prev,
        state: locationHint.stateId,
        district: locationHint.districtId || ''
      }))
    }
  }, [locationHint, states, formData.state])

  const getBlockOptions = () => {
    if (!wards || wards.length === 0) return []
    const options = wards.filter((ward) => ['block', 'taluka', 'ward', 'municipality'].includes(ward.type))
    return options.length ? options : wards
  }

  const getVillageOptions = () => {
    if (!wards || wards.length === 0) return []
    const villages = wards.filter((ward) => ward.type === 'village')
    return villages.length ? villages : wards
  }

  const getStateName = () => {
    return states.find((state) => state._id === formData.state)?.name || ''
  }

  const getDistrictName = () => {
    return districts.find((district) => district._id === formData.district)?.name || ''
  }

  const getWardName = (wardId) => {
    return wards.find((ward) => ward._id === wardId)?.name || ''
  }

  const startVoiceRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.start()
    }
  }

  const autoFillFarmerData = (farmerId) => {
    const farmer = {
      '12345678901': {
        name: 'Rajesh Kumar Singh',
        state: 'Bihar',
        district: 'Sitamarhi',
        block: 'Bajpatti',
        village: 'Parsauni',
        farmArea: 3.5,
        areaUnit: 'acres',
        soilType: 'loamy',
        soilPH: 6.8,
        irrigation: 'high',
        prevCrop: 'Wheat',
        prevYield: 48
      },
      '98765432109': {
        name: 'Sunita Devi',
        state: 'Odisha',
        district: 'Mayurbhanj',
        block: 'Baripada',
        village: 'Kusumbandh',
        farmArea: 2.2,
        areaUnit: 'hectares',
        soilType: 'red',
        soilPH: 6.2,
        irrigation: 'medium',
        prevCrop: 'Paddy',
        prevYield: 38
      }
    }[farmerId]

    if (farmer) {
      setFormData((prev) => ({
        ...prev,
        farmArea: farmer.farmArea.toString(),
        pastCrop: farmer.prevCrop,
        pastYield: farmer.prevYield.toString()
      }))
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))

    if (name === 'farmerId' && value.length === 11) {
      autoFillFarmerData(value)
    }

    // Clear errors
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.farmerId || !/^\d{11}$/.test(formData.farmerId)) {
      newErrors.farmerId = 'Please enter a valid 11-digit Farmer ID'
    }

    if (!formData.state) newErrors.state = 'Please select a state'
    if (!formData.district) newErrors.district = 'Please select a district'
    if (!formData.block) newErrors.block = 'Please select a block'
    if (!formData.village) newErrors.village = 'Please select a village'
    if (!formData.farmArea) newErrors.farmArea = 'Please enter farm area'
    if (!formData.pastCrop) newErrors.pastCrop = 'Please enter past crop'
    if (!formData.pastYield) newErrors.pastYield = 'Please enter past yield'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsAnalyzing(true)

    // Simulate API call
    setTimeout(() => {
      const prediction = {
        id: Date.now(),
        state: getStateName(),
        district: getDistrictName(),
        block: getWardName(formData.block),
        village: getWardName(formData.village),
        farmArea: formData.farmArea,
        pastCrop: formData.pastCrop,
        pastYield: formData.pastYield,
        predictedYield: (parseFloat(formData.pastYield) * (1.1 + Math.random() * 0.2)).toFixed(1),
        confidence: (85 + Math.random() * 10).toFixed(1),
        timestamp: new Date().toLocaleString()
      }

      setPredictions(prev => [prediction, ...prev])
      setIsAnalyzing(false)
      
      // Show success message
      alert(`Prediction completed! Expected yield: ${prediction.predictedYield} q/ha with ${prediction.confidence}% confidence`)
    }, 2000)
  }

  const handleReset = () => {
    setFormData({
      farmerId: '',
      state: '',
      district: '',
      block: '',
      village: '',
      farmArea: '',
      pastCrop: '',
      pastYield: ''
    })
    setErrors({})
  }

  const getDistricts = () => {
    if (!formData.state) return []
    return Object.keys(locationData[formData.state] || {})
  }

  const getBlocks = () => {
    if (!formData.state || !formData.district) return []
    return Object.keys(locationData[formData.state]?.[formData.district] || {})
  }

  const getVillages = () => {
    if (!formData.state || !formData.district || !formData.block) return []
    return locationData[formData.state]?.[formData.district]?.[formData.block] || []
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🌾 Crop Yield Prediction
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            AI-powered crop yield prediction with 95% accuracy. Enter your farm details for personalized predictions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Farmer ID */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Farmer ID (11 digits) *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="farmerId"
                      value={formData.farmerId}
                      onChange={handleInputChange}
                      placeholder="Type or paste 11-digit ID (e.g. 12345678901)"
                      maxLength={20}
                      className={`w-full px-4 py-3 pr-12 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                        errors.farmerId ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={startVoiceRecognition}
                      className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-2 rounded-full transition-all ${
                        isListening 
                          ? 'bg-red-500 text-white animate-pulse' 
                          : 'text-gray-400 hover:text-primary-600'
                      }`}
                    >
                      🎤
                    </button>
                  </div>
                  {errors.farmerId && (
                    <p className="mt-2 text-sm text-red-600">{errors.farmerId}</p>
                  )}
                </div>

                {/* Location Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      State *
                    </label>
                    <select
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      disabled={loadingStates}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                        errors.state ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                      } ${loadingStates ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    >
                      <option value="">Select State</option>
                      {states.map((state) => (
                        <option key={state._id} value={state._id}>
                          {state.name}
                        </option>
                      ))}
                    </select>
                    {errors.state && (
                      <p className="mt-2 text-sm text-red-600">{errors.state}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      District *
                    </label>
                    <select
                      name="district"
                      value={formData.district}
                      onChange={handleInputChange}
                      disabled={!formData.state || loadingDistricts}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                        errors.district ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                      } ${!formData.state || loadingDistricts ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    >
                      <option value="">Select District</option>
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
                      <p className="mt-2 text-sm text-red-600">{errors.district}</p>
                    )}
                  </div>
                </div>

                <div className="mb-4 rounded-xl border border-dashed border-green-200 p-4 bg-green-50">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-green-700">Auto-detect location</h3>
                      <p className="text-sm text-gray-600">
                        Use your device GPS to prefill state and district.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={detectLocation}
                      className="inline-flex items-center justify-center rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700"
                    >
                      Detect Location
                    </button>
                  </div>
                  {locationError && (
                    <p className="mt-3 text-sm text-gray-700">{locationError}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Block / Ward *
                    </label>
                    <select
                      name="block"
                      value={formData.block}
                      onChange={handleInputChange}
                      disabled={!formData.district || loadingWards}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                        errors.block ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                      } ${!formData.district || loadingWards ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    >
                      <option value="">Select Block / Ward</option>
                      {getBlockOptions().length === 0 && formData.district && !loadingWards && (
                        <option value="" disabled>
                          No block/ward options available
                        </option>
                      )}
                      {getBlockOptions().map((ward) => (
                        <option key={ward._id} value={ward._id}>
                          {ward.name}
                        </option>
                      ))}
                    </select>
                    {errors.block && (
                      <p className="mt-2 text-sm text-red-600">{errors.block}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Village *
                    </label>
                    <select
                      name="village"
                      value={formData.village}
                      onChange={handleInputChange}
                      disabled={!formData.block || loadingWards}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                        errors.village ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                      } ${!formData.block || loadingWards ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    >
                      <option value="">Select Village</option>
                      {getVillageOptions().length === 0 && formData.block && !loadingWards && (
                        <option value="" disabled>
                          No village options available
                        </option>
                      )}
                      {getVillageOptions().map((ward) => (
                        <option key={ward._id} value={ward._id}>
                          {ward.name}
                        </option>
                      ))}
                    </select>
                    {errors.village && (
                      <p className="mt-2 text-sm text-red-600">{errors.village}</p>
                    )}
                  </div>
                </div>

                {/* Farm Details */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Farm Area (e.g., 2.5 hectares) *
                  </label>
                  <input
                    type="number"
                    name="farmArea"
                    value={formData.farmArea}
                    onChange={handleInputChange}
                    placeholder="e.g., 2.5"
                    step="0.1"
                    min="0.1"
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                      errors.farmArea ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.farmArea && (
                    <p className="mt-2 text-sm text-red-600">{errors.farmArea}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Past Crop *
                    </label>
                    <input
                      type="text"
                      name="pastCrop"
                      value={formData.pastCrop}
                      onChange={handleInputChange}
                      placeholder="e.g., Rice"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                        errors.pastCrop ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.pastCrop && (
                      <p className="mt-2 text-sm text-red-600">{errors.pastCrop}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Past Yield (q/ha) *
                    </label>
                    <input
                      type="number"
                      name="pastYield"
                      value={formData.pastYield}
                      onChange={handleInputChange}
                      placeholder="e.g., 45.2"
                      step="0.1"
                      min="0"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                        errors.pastYield ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.pastYield && (
                      <p className="mt-2 text-sm text-red-600">{errors.pastYield}</p>
                    )}
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex gap-4">
                  <button
                    type="submit"
                    disabled={isAnalyzing}
                    className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAnalyzing ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Analyzing...
                      </>
                    ) : (
                      '🔮 Generate Prediction'
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-lg transition-all"
                  >
                    🔄 Reset
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Recent Predictions */}
          <div>
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Recent Predictions</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {predictions.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No predictions yet. Generate one to see history here.
                  </p>
                ) : (
                  predictions.map((prediction) => (
                    <div key={prediction.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="font-medium text-gray-900">
                            {prediction.state} - {prediction.district}
                          </div>
                          <div className="text-sm text-gray-600">
                            {prediction.block}, {prediction.village}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-primary-600">
                            {prediction.predictedYield} q/ha
                          </div>
                          <div className="text-xs text-gray-500">
                            {prediction.confidence}% confidence
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-gray-500">
                        {prediction.timestamp}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CropPrediction
