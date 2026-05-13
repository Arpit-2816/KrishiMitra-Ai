import React, { useState, useEffect, useRef } from 'react'
import axios from 'axios'

const PestDetection = () => {
  const [formData, setFormData] = useState({
    cropType: '',
    affectedArea: '',
    symptoms: '',
    weather: 'hot-humid',
    infestation: 'light',
    state: '',
    district: '',
    ward: ''
  })
  const [errors, setErrors] = useState({})
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [uploadedImage, setUploadedImage] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [states, setStates] = useState([])
  const [districts, setDistricts] = useState([])
  const [wards, setWards] = useState([])
  const [errorMessage, setErrorMessage] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    fetchStates()
    const savedHistory = localStorage.getItem('pestHistory')
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory))
    }
  }, [])

  const fetchStates = async () => {
    try {
      const response = await axios.get('/api/locations/states')
      if (response.data.success) {
        setStates(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching states:', error)
    }
  }

  const fetchDistricts = async (stateId) => {
    if (!stateId) {
      setDistricts([])
      return
    }
    try {
      const response = await axios.get(`/api/locations/districts/${stateId}`)
      if (response.data.success) {
        setDistricts(response.data.data)
      } else {
        setDistricts([])
      }
    } catch (error) {
      console.error('Error fetching districts:', error)
      setDistricts([])
    }
  }

  const fetchWards = async (districtId) => {
    if (!districtId) {
      setWards([])
      return
    }
    try {
      const response = await axios.get(`/api/locations/wards/${districtId}`)
      if (response.data.success) {
        setWards(response.data.data)
      } else {
        setWards([])
      }
    } catch (error) {
      console.error('Error fetching wards:', error)
      setWards([])
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => {
      const nextState = { ...prev, [name]: value }
      if (name === 'state') {
        nextState.district = ''
        nextState.ward = ''
        fetchDistricts(value)
      }
      if (name === 'district') {
        nextState.ward = ''
        fetchWards(value)
      }
      return nextState
    })

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      alert('File too large! Max 5MB')
      return
    }

    setSelectedFile(file)
    const reader = new FileReader()
    reader.onload = (event) => {
      setUploadedImage(event.target?.result || null)
    }
    reader.readAsDataURL(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.currentTarget.classList.add('border-primary-500', 'bg-primary-50')
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50')
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50')

    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      const reader = new FileReader()
      reader.onload = (event) => {
        setUploadedImage(event.target?.result || null)
      }
      reader.readAsDataURL(file)
    }
  }

  const normalizeSeverity = (value) => {
    if (!value) return 'Medium'
    const text = String(value).trim().toLowerCase()
    if (text.includes('critical')) return 'Critical'
    if (text.includes('very high') || text.includes('very_high')) return 'Very High'
    if (text.includes('high')) return 'High'
    if (text.includes('low')) return 'Low'
    if (text.includes('medium')) return 'Medium'
    return text.charAt(0).toUpperCase() + text.slice(1)
  }

  const normalizeAnalysis = (analysis) => {
    if (!analysis || typeof analysis !== 'object') {
      return {
        name: 'Unknown Condition',
        diseaseName: 'Unknown Condition',
        diseaseType: 'Unknown',
        sev: 'Medium',
        severity: 'Medium',
        confidence: 0,
        risk: 'Medium',
        loss: 'Unknown',
        treat: ['Unable to determine diagnosis from provided data.'],
        quick: analysis?.summary || 'Review the image and try again.',
        summary: analysis?.summary || '',
        symptoms: [],
        recommendations: {
          immediate: [],
          shortTerm: [],
          prevention: []
        },
        followUp: {}
      }
    }

    const confidence = Number(String(analysis.confidence || analysis.confidencePercentage || analysis.confidencePercent || 0).replace(/[^0-9.]/g, '')) || 0
    const severity = normalizeSeverity(analysis.severity || analysis.sev || analysis.hazard || analysis.risk || 'Medium')
    const recommendations = {
      immediate: Array.isArray(analysis.recommendations?.immediate)
        ? analysis.recommendations.immediate
        : Array.isArray(analysis.immediate)
        ? analysis.immediate
        : [],
      shortTerm: Array.isArray(analysis.recommendations?.shortTerm)
        ? analysis.recommendations.shortTerm
        : Array.isArray(analysis.shortTerm)
        ? analysis.shortTerm
        : [],
      prevention: Array.isArray(analysis.recommendations?.prevention)
        ? analysis.recommendations.prevention
        : Array.isArray(analysis.prevention)
        ? analysis.prevention
        : []
    }

    const symptoms = Array.isArray(analysis.symptoms)
      ? analysis.symptoms
      : typeof analysis.symptoms === 'string'
      ? analysis.symptoms.split(/[,;\n]/).map((item) => item.trim()).filter(Boolean)
      : []

    const resultData = {
      diseaseName: analysis.diseaseName || analysis.name || analysis.diagnosis || 'Unknown Condition',
      diseaseType: analysis.diseaseType || analysis.type || analysis.category || 'Unknown',
      severity,
      confidence: Math.min(100, Math.max(0, confidence)),
      symptoms,
      summary: analysis.summary || analysis.description || analysis.analysis || '',
      recommendations,
      followUp: analysis.followUp || analysis.follow_up || {},
      risk: analysis.risk || analysis.overallRisk || 'Medium',
      loss: analysis.loss || analysis.cropLoss || 'Unknown',
      quick: analysis.quick || analysis.recommendationSummary || analysis.summary || 'Review the advice and apply recommended actions.',
      name: analysis.diseaseName || analysis.name || analysis.diagnosis || 'Unknown Condition',
      sci: analysis.diseaseType || analysis.type || 'Unknown',
      sev: severity,
      treat: recommendations.immediate.length ? recommendations.immediate : [analysis.treat || 'Follow expert recommended action'],
      imageUrl: analysis.imageUrl || uploadedImage
    }

    return resultData
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.cropType) {
      newErrors.cropType = 'Please select crop type'
    }

    if (!formData.affectedArea) {
      newErrors.affectedArea = 'Please select affected area'
    }

    if (!uploadedImage) {
      newErrors.image = 'Please upload a crop image for analysis.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const saveToHistory = (record) => {
    setHistory((prevHistory) => {
      const newHistory = [record, ...prevHistory].slice(0, 10)
      localStorage.setItem('pestHistory', JSON.stringify(newHistory))
      return newHistory
    })
  }

  const handleAnalyze = async () => {
    if (!validateForm()) {
      return
    }

    setErrorMessage('')
    setIsAnalyzing(true)

    try {
      const payload = new FormData()
      const file = selectedFile || fileInputRef.current?.files?.[0]
      if (file) {
        payload.append('image', file)
      }

      payload.append('cropType', formData.cropType)
      payload.append('affectedArea', formData.affectedArea)
      payload.append('symptoms', formData.symptoms)
      payload.append('weather', formData.weather)
      payload.append('infestation', formData.infestation)
      payload.append('state', formData.state)
      payload.append('district', formData.district)
      payload.append('ward', formData.ward)

      const response = await axios.post('/api/pest-detection/detect', payload)
      if (!response.data?.success) {
        throw new Error(response.data?.message || 'AI analysis failed')
      }

      const analysis = normalizeAnalysis(response.data.data?.analysis || response.data.data)
      setResult(analysis)
      saveToHistory({
        ...formData,
        diseaseName: analysis.diseaseName,
        diseaseType: analysis.diseaseType,
        severity: analysis.severity,
        confidence: analysis.confidence,
        summary: analysis.summary,
        recommendations: analysis.recommendations,
        quick: analysis.quick,
        timestamp: Date.now(),
        imagePreview: uploadedImage
      })
    } catch (error) {
      console.error('Pest detection request failed:', error)
      setErrorMessage(error.response?.data?.message || error.message || 'Unable to analyze the image right now.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleReset = () => {
    setFormData({
      cropType: '',
      affectedArea: '',
      symptoms: '',
      weather: 'hot-humid',
      infestation: 'light',
      state: '',
      district: '',
      ward: ''
    })
    setUploadedImage(null)
    setSelectedFile(null)
    setResult(null)
    setErrors({})
    setErrorMessage('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const getSeverityColor = (severity) => {
    if (severity === 'Very High' || severity === 'High' || severity === 'Critical') {
      return 'bg-red-100 text-red-700 border-red-200'
    }
    if (severity === 'Medium') {
      return 'bg-yellow-100 text-yellow-700 border-yellow-200'
    }
    return 'bg-green-100 text-green-700 border-green-200'
  }

  const getSeverityIcon = (severity) => {
    if (severity === 'Critical' || severity === 'High' || severity === 'Very High') {
      return '🚨'
    }
    if (severity === 'Medium') {
      return '⚠️'
    }
    return '✅'
  }

  const handleDownload = () => {
    const data = {
      disease: result.diseaseName || result.name,
      confidence: `${result.confidence ?? 0}%`,
      severity: result.severity || result.sev,
      recommendations: result.recommendations || {},
      timestamp: new Date().toISOString()
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pest-report-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🐛 AI-Powered Pest Detection System
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Advanced pest identification & treatment recommendations • Real-time analysis with government pest database
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Input Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Pest Detection Analysis</h3>
              
              {/* Image Upload */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Crop/Leaf Image
                </label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-primary-500 hover:bg-primary-50 transition-all"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <div className="text-5xl mb-4">📸</div>
                  <div className="text-lg font-medium text-gray-700 mb-2">
                    Click or drag image here
                  </div>
                  <div className="text-sm text-gray-500">
                    Supports JPG, PNG (Max 5MB)
                  </div>
                </div>
                {errors.image && (
                  <p className="mt-2 text-sm text-red-600">{errors.image}</p>
                )}
                {errorMessage && (
                  <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
                    {errorMessage}
                  </div>
                )}
                {uploadedImage && (
                  <img
                    src={uploadedImage}
                    alt="Uploaded crop"
                    className="w-full max-h-64 object-contain rounded-lg mt-4 border border-gray-200"
                  />
                )}
              </div>

              {/* Crop Type */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Crop Type *
                </label>
                <select
                  name="cropType"
                  value={formData.cropType}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all ${
                    errors.cropType ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select crop</option>
                  <option value="rice">Rice</option>
                  <option value="wheat">Wheat</option>
                  <option value="maize">Maize</option>
                  <option value="cotton">Cotton</option>
                  <option value="tomato">Tomato</option>
                  <option value="potato">Potato</option>
                  <option value="sugarcane">Sugarcane</option>
                </select>
                {errors.cropType && (
                  <p className="mt-2 text-sm text-red-600">{errors.cropType}</p>
                )}
              </div>

              {/* Affected Area */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Affected Area *
                </label>
                <select
                  name="affectedArea"
                  value={formData.affectedArea}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all ${
                    errors.affectedArea ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select area</option>
                  <option value="leaves">Leaves</option>
                  <option value="stem">Stem</option>
                  <option value="fruit">Fruit/Grain</option>
                  <option value="roots">Roots</option>
                  <option value="whole">Whole Plant</option>
                </select>
                {errors.affectedArea && (
                  <p className="mt-2 text-sm text-red-600">{errors.affectedArea}</p>
                )}
              </div>

              {/* Symptoms */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Visible Symptoms (Optional)
                </label>
                <textarea
                  name="symptoms"
                  value={formData.symptoms}
                  onChange={handleInputChange}
                  placeholder="e.g., Yellow spots, holes in leaves, wilting..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all resize-vertical"
                />
              </div>

              {/* Weather and Infestation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Weather
                  </label>
                  <select
                    name="weather"
                    value={formData.weather}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  >
                    <option value="hot-humid">Hot & Humid</option>
                    <option value="hot-dry">Hot & Dry</option>
                    <option value="mild">Mild</option>
                    <option value="rainy">Rainy</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Infestation
                  </label>
                  <select
                    name="infestation"
                    value={formData.infestation}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  >
                    <option value="light">Light</option>
                    <option value="moderate">Moderate</option>
                    <option value="severe">Severe</option>
                  </select>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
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
                    '🔍 Analyze Pest'
                  )}
                </button>
                <button
                  onClick={handleReset}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-lg transition-all"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Right: Results & History */}
          <div className="lg:col-span-1">
            {/* Detection Results */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Detection Results</h3>
              
              {result ? (
                <>
                  {/* Alert Badge */}
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm mb-6 ${getSeverityColor(result.sev)}`}>
                    <span>{getSeverityIcon(result.sev)}</span>
                    <span>{result.sev} Alert</span>
                  </div>

                  {/* Pest Info */}
                  <div className="bg-gray-50 rounded-xl p-6 mb-6 border-l-4 border-red-500">
                    <div className="text-2xl font-bold text-red-600 mb-2">{result.name}</div>
                    <div className="text-sm text-gray-600 italic mb-4">{result.sci}</div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white p-3 rounded-lg">
                        <div className="text-xs text-gray-600 font-medium mb-1">CONFIDENCE</div>
                        <div className="text-lg font-bold text-gray-900">{result.confidence}%</div>
                      </div>
                      <div className="bg-white p-3 rounded-lg">
                        <div className="text-xs text-gray-600 font-medium mb-1">SEVERITY</div>
                        <div className="text-lg font-bold text-gray-900">{result.sev}</div>
                      </div>
                      <div className="bg-white p-3 rounded-lg">
                        <div className="text-xs text-gray-600 font-medium mb-1">SPREAD RISK</div>
                        <div className="text-lg font-bold text-gray-900">{result.risk}</div>
                      </div>
                      <div className="bg-white p-3 rounded-lg">
                        <div className="text-xs text-gray-600 font-medium mb-1">CROP LOSS</div>
                        <div className="text-lg font-bold text-gray-900">{result.loss}</div>
                      </div>
                    </div>
                  </div>

                  {/* Treatment Section */}
                  <div className="bg-green-50 rounded-xl p-6 mb-6 border border-green-200">
                    <div className="flex items-center gap-2 text-lg font-bold text-green-700 mb-4">
                      <span>💊</span>
                      <span>Recommended Treatments</span>
                    </div>
                    <ul className="space-y-3">
                      {result.treat.map((treatment, index) => (
                        <li key={index} className="flex items-start gap-2 bg-white p-3 rounded-lg border-l-3 border-green-500">
                          <span>💊</span>
                          <span className="text-gray-900">{treatment}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Quick Actions */}
                  <div className="bg-orange-50 rounded-xl p-6 border border-orange-200">
                    <div className="text-sm font-bold text-orange-700 mb-2">⚡ Quick Actions</div>
                    <div className="text-sm text-gray-700">{result.quick}</div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleDownload}
                      className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-all"
                    >
                      📥 Download
                    </button>
                    <button
                      onClick={() => alert('Detection saved to history!')}
                      className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-all"
                    >
                      💾 Save
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4 opacity-50">🔬</div>
                  <div className="text-lg font-semibold text-gray-900 mb-2">No Analysis Yet</div>
                  <div className="text-gray-600">Upload an image and fill details to detect pests</div>
                </div>
              )}
            </div>

            {/* Detection History */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Detection History</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {history.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-sm text-gray-600">No detection history</div>
                  </div>
                ) : (
                  history.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{item.name}</div>
                        <div className="text-sm text-gray-600">{new Date(item.timestamp).toLocaleDateString()} • {item.cropType}</div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-bold ${getSeverityColor(item.sev)}`}>
                        {item.sev}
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

export default PestDetection
