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

  // Fetch states on component mount
  useEffect(() => {
    const fetchStates = async () => {
      setLoadingStates(true)
      try {
        const response = await fetch('http://localhost:4000/api/locations/states')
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
          const response = await fetch(`http://localhost:4000/api/locations/districts/${formData.state}`)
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
      setFormData(prev => ({ ...prev, district: '', block: '', village: '' }))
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
          const response = await fetch(`http://localhost:4000/api/locations/wards/${formData.district}`)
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
      // Reset block and village when district changes
      setFormData(prev => ({ ...prev, block: '', village: '' }))
      setWards([])
    }
  }, [formData.district])

  const locationData = {
    "Bihar": {
      "Sitamarhi": {
        "Bajpatti": ["Bajpatti", "Laukahi", "Parsauni"],
        "Pupri": ["Pupri", "Dumra", "Bathnaha"],
        "Riga": ["Riga", "Sonbarsa", "Nanpur"]
      },
      "Patna": {
        "Patna Sadar": ["Patna City", "Kankarbagh", "Rajendra Nagar"],
        "Danapur": ["Danapur", "Khagaul", "Bihta"],
        "Sampatchak": ["Sampatchak", "Phulwari", "Maner"]
      }
    },
    "Odisha": {
      "Mayurbhanj": {
        "Baripada": ["Baripada Town", "Kusumbandh", "Jamada"],
        "Rairangpur": ["Rairangpur", "Tiring", "Bisoi"],
        "Karanjia": ["Karanjia", "Thakurmunda", "Bangriposi"]
      },
      "Balasore": {
        "Balasore Sadar": ["Balasore", "Soro", "Simulia"],
        "Jaleswar": ["Jaleswar", "Bhograi", "Basta"],
        "Remuna": ["Remuna", "Nilagiri", "Oupada"]
      }
    },
    "Punjab": {
      "Ludhiana": {
        "Ludhiana East": ["Model Town", "Civil Lines", "Sarabha Nagar"],
        "Ludhiana West": ["Haibowal", "Tibba", "Dhandari"],
        "Jagraon": ["Jagraon", "Sidhwan", "Raikot"]
      },
      "Amritsar": {
        "Amritsar-I": ["Ram Bagh", "Chheharta", "Majitha"],
        "Amritsar-II": ["Ajnala", "Rayya", "Attari"],
        "Tarn Taran": ["Tarn Taran", "Patti", "Khadur Sahib"]
      }
    }
  }

  const farmerDB = {
    "12345678901": {
      name: "Rajesh Kumar Singh",
      state: "Bihar",
      district: "Sitamarhi",
      block: "Bajpatti",
      village: "Parsauni",
      farmArea: 3.5,
      areaUnit: "acres",
      soilType: "loamy",
      soilPH: 6.8,
      irrigation: "high",
      prevCrop: "Wheat",
      prevYield: 48
    },
    "98765432109": {
      name: "Sunita Devi",
      state: "Odisha",
      district: "Mayurbhanj",
      block: "Baripada",
      village: "Kusumbandh",
      farmArea: 2.2,
      areaUnit: "hectares",
      soilType: "red",
      soilPH: 6.2,
      irrigation: "medium",
      prevCrop: "Paddy",
      prevYield: 38
    }
  }

  useEffect(() => {
    // Initialize voice recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = 'en-US'

      recognitionRef.current.onstart = () => {
        setIsListening(true)
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
      }

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript.trim()
        const digits = transcript.replace(/\D/g, '')
        if (digits.length >= 11) {
          setFormData(prev => ({ ...prev, farmerId: digits.substring(0, 11) }))
          autoFillFarmerData(digits.substring(0, 11))
        }
      }

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
      }
    }
  }, [])

  const startVoiceRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.start()
    }
  }

  const autoFillFarmerData = (farmerId) => {
    const farmer = farmerDB[farmerId]
    if (farmer) {
      setFormData(prev => ({
        ...prev,
        state: farmer.state,
        district: farmer.district,
        block: farmer.block,
        village: farmer.village,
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
        state: formData.state,
        district: formData.district,
        block: formData.block,
        village: formData.village,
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
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                        errors.state ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Select State</option>
                      {Object.keys(locationData).map(state => (
                        <option key={state} value={state}>{state}</option>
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
                      disabled={!formData.state}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                        errors.district ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                      } ${!formData.state ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    >
                      <option value="">Select District</option>
                      {getDistricts().map(district => (
                        <option key={district} value={district}>{district}</option>
                      ))}
                    </select>
                    {errors.district && (
                      <p className="mt-2 text-sm text-red-600">{errors.district}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Block *
                    </label>
                    <select
                      name="block"
                      value={formData.block}
                      onChange={handleInputChange}
                      disabled={!formData.district}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                        errors.block ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                      } ${!formData.district ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    >
                      <option value="">Select Block</option>
                      {getBlocks().map(block => (
                        <option key={block} value={block}>{block}</option>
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
                      disabled={!formData.block}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                        errors.village ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                      } ${!formData.block ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    >
                      <option value="">Select Village</option>
                      {getVillages().map(village => (
                        <option key={village} value={village}>{village}</option>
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
