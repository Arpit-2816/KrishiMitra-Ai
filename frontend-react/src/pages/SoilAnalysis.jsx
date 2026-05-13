import React, { useState, useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const SoilAnalysis = () => {
  const [uploadedFile, setUploadedFile] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [recommendations, setRecommendations] = useState([])
  const [chartData, setChartData] = useState({
    donut: [40, 30, 30],
    bar: {
      labels: ['Iron', 'Magnesium', 'Zinc', 'Copper'],
      values: [12, 6, 3, 2.8]
    }
  })
  const [comparisonBlocks, setComparisonBlocks] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  
  const donutCanvasRef = useRef(null)
  const barCanvasRef = useRef(null)
  const donutChartInstanceRef = useRef(null)
  const barChartInstanceRef = useRef(null)
  const fileInputRef = useRef(null)

  const soilTypes = [
    {
      name: 'Clay Loam',
      desc: 'Good water retention, slow drainage',
      rec: 'Add organic matter; deep-till to improve aeration',
      image: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?q=80&w=687&auto=format&fit=crop'
    },
    {
      name: 'Sandy Soil',
      desc: 'Fast drainage, low nutrient retention',
      rec: 'Incorporate compost; use mulch to conserve moisture',
      image: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?q=80&w=600&auto=format&fit=crop'
    },
    {
      name: 'Peat Soil',
      desc: 'High organic matter, acidic',
      rec: 'Raise pH with lime; balance with compost',
      image: 'https://images.unsplash.com/photo-1666204629747-dcf45c4290e1?q=80&w=1170&auto=format&fit=crop'
    },
    {
      name: 'Silt Soil',
      desc: 'Fertile and retains moisture',
      rec: 'Maintain drainage; add gypsum if needed',
      image: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?q=80&w=1170&auto=format&fit=crop'
    }
  ]

  const soilGraphData = {
    "Clay Loam": [55, 25, 20],
    "Sandy Soil": [20, 15, 10],
    "Peat Soil": [40, 20, 12],
    "Silt Soil": [35, 28, 20]
  }

  const micronutrients = {
    "Clay Loam": [18, 9, 2.5, 1.1],
    "Sandy Soil": [4, 3, 1, 0.5],
    "Peat Soil": [14, 7, 2, 1],
    "Silt Soil": [10, 6, 2.3, 1.2]
  }

  useEffect(() => {
    createCharts(chartData.donut, chartData.bar.labels, chartData.bar.values)

    return () => {
      donutChartInstanceRef.current?.destroy()
      barChartInstanceRef.current?.destroy()
    }
  }, [chartData])

  const createCharts = (donutData, barLabels, barValues) => {
    // Destroy existing charts before recreating
    donutChartInstanceRef.current?.destroy()
    barChartInstanceRef.current?.destroy()

    const donutCtx = donutCanvasRef.current?.getContext('2d')
    if (donutCtx) {
      donutChartInstanceRef.current = new Chart(donutCtx, {
        type: 'doughnut',
        data: {
          labels: ['Nitrogen (N)', 'Phosphorus (P)', 'Potassium (K)'],
          datasets: [{
            data: donutData,
            backgroundColor: ['#2FA84F', '#FF9F1C', '#4C9AFF']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom' },
            tooltip: { enabled: true }
          }
        }
      })
    }

    const barCtx = barCanvasRef.current?.getContext('2d')
    if (barCtx) {
      barChartInstanceRef.current = new Chart(barCtx, {
        type: 'bar',
        data: {
          labels: barLabels,
          datasets: [{
            label: 'ppm',
            data: barValues,
            backgroundColor: '#2FA84F'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true }
          }
        }
      })
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setUploadedFile(file)
      // For demo, trigger analyze
      setTimeout(() => analyze(), 500)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.currentTarget.classList.add('bg-green-50')
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.currentTarget.classList.remove('bg-green-50')
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.currentTarget.classList.remove('bg-green-50')
    
    const file = e.dataTransfer.files[0]
    if (file) {
      setUploadedFile(file)
      setTimeout(() => analyze(), 500)
    }
  }

  const analyze = () => {
    setIsAnalyzing(true)
    
    // Simulate analysis with random data
    setTimeout(() => {
      const N = Math.floor(20 + Math.random() * 60)
      const P = Math.floor(10 + Math.random() * 50)
      const K = Math.max(5, 100 - N - P)
      
      const iron = +(5 + Math.random() * 20).toFixed(1)
      const mag = +(3 + Math.random() * 10).toFixed(1)
      const zinc = +(0.5 + Math.random() * 6).toFixed(1)
      const copper = +(0.3 + Math.random() * 3).toFixed(1)

      // Update charts
      createCharts([N, P, K], ['Iron', 'Magnesium', 'Zinc', 'Copper'], [iron, mag, zinc, copper])

      // Generate recommendations
      const recs = []
      if (N < 40) {
        recs.push('Apply a nitrogen-rich fertilizer (example: 20-20-0) at recommended dosage.')
      } else {
        recs.push('Nitrogen levels adequate; maintain with organic mulch.')
      }

      if (P < 20) {
        recs.push('Add phosphate fertilizer (e.g., 10-20-10) or bone meal to improve P.')
      } else {
        recs.push('Phosphorus levels okay.')
      }

      if (K < 30) {
        recs.push('Apply potassium fertilizer (e.g., muriate of potash) as needed.')
      } else {
        recs.push('Potassium adequate.')
      }

      if (iron < 8) {
        recs.push('Iron is low — consider chelated iron foliar spray.')
      }
      if (zinc < 1) {
        recs.push('Zinc is low — use zinc sulfate at recommended dose.')
      }

      recs.push('Add organic matter (compost) to improve soil structure and water retention.')
      recs.push('Perform pH test; add lime if soil is too acidic.')

      setRecommendations(recs)
      setIsAnalyzing(false)
    }, 2000)
  }

  const handleSoilTypeClick = (soil) => {
    const npk = soilGraphData[soil.name] || [35, 30, 35]
    const micro = ['Iron', 'Magnesium', 'Zinc', 'Copper']
    const microVal = micronutrients[soil.name] || [8, 4, 1.5, 0.8]

    // Update main charts
    createCharts(npk, micro, microVal)

    // Update recommendations
    setRecommendations([
      `<strong>${soil.name}:</strong> ${soil.desc}`,
      soil.rec
    ])

    // Add comparison block
    addComparisonBlock(soil.name, soil.image, npk, micro, microVal)
  }

  const addComparisonBlock = (soilName, imgURL, npk, micro, microVal) => {
    const id = Date.now()
    const newBlock = {
      id,
      name: soilName,
      image: imgURL,
      npk,
      micro,
      microVal
    }

    setComparisonBlocks(prev => [...prev, newBlock])
  }

  const removeComparisonBlock = (id) => {
    setComparisonBlocks(prev => prev.filter(block => block.id !== id))
  }

  const toggleComparisonBlock = (id) => {
    setComparisonBlocks(prev => 
      prev.map(block => 
        block.id === id ? { ...block, collapsed: !block.collapsed } : block
      )
    )
  }

  const handleSpeak = () => {
    const text = recommendations.join('. ')
    const hi = 'सुझाव: ' + text
    
    try {
      const utter = new SpeechSynthesisUtterance(hi)
      utter.lang = 'hi-IN'
      window.speechSynthesis.speak(utter)
    } catch (e) {
      alert('SpeechSynthesis not supported in this browser')
    }
  }

  const handleDownload = () => {
    // This would use jsPDF in a real implementation
    alert('PDF download functionality would be implemented here')
  }

  const filteredSoilTypes = soilTypes.filter(soil => 
    soil.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    soil.desc.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🌱 Soil Analysis & Recommendations
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Upload soil test data (PDF/CSV/TXT) or images. Interactive charts show key nutrients — dynamically generated with Chart.js.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Upload */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Upload Soil Sample Data</h3>
              
              {/* Dropzone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-green-500 rounded-xl p-8 text-center cursor-pointer hover:bg-green-50 transition-all"
              >
                <div className="text-4xl mb-4">📤</div>
                <div className="text-lg font-bold text-gray-700 mb-2">
                  Drag & Drop soil test files
                </div>
                <div className="text-sm text-gray-500">
                  or click to browse • PDF / CSV / TXT / JPG
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.csv,.txt,image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 mt-4">
                <button
                  onClick={analyze}
                  disabled={isAnalyzing}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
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
                    'Analyze Data'
                  )}
                </button>
                <button
                  onClick={() => {
                    setUploadedFile(null)
                    setRecommendations(['Upload and press Analyze to generate recommendations.'])
                    createCharts([40, 30, 30], ['Iron', 'Magnesium', 'Zinc', 'Copper'], [12, 6, 3, 2.8])
                  }}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-all"
                >
                  Reset
                </button>
              </div>

              <div className="mt-4 text-sm text-gray-500">
                Supported formats: PDF, CSV, TXT, JPG. For demo, press Analyze to populate charts.
              </div>
            </div>
          </div>

          {/* Middle: Analysis Results */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Analysis Results</h3>
              
              {/* Preview Image */}
              <div className="bg-gray-100 rounded-xl overflow-hidden mb-4">
                <img
                  src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1400&auto=format&fit=crop"
                  alt="Soil Analysis Preview"
                  className="w-full h-64 object-cover"
                />
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="bg-white rounded-lg p-4">
                  <canvas ref={donutCanvasRef} style={{ maxHeight: '200px' }}></canvas>
                  <div className="text-sm text-gray-600 mt-2 text-center">
                    Key Nutrients Overview (NPK distribution)
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <canvas ref={barCanvasRef} style={{ maxHeight: '200px' }}></canvas>
                  <div className="text-sm text-gray-600 mt-2 text-center">
                    Micronutrient Levels
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <div className="mb-4">
                <h4 className="text-lg font-bold text-gray-900 mb-2">Personalized Recommendations</h4>
                <ul className="space-y-2">
                  {recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start gap-2 text-gray-700">
                      <span className="text-green-600 mt-1">✓</span>
                      <span dangerouslySetInnerHTML={{ __html: rec }}></span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleDownload}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-all"
                >
                  📄 Download Report (PDF)
                </button>
                <button
                  onClick={handleSpeak}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-all"
                >
                  🔊 Listen (Hindi)
                </button>
              </div>

              {/* Comparison Blocks */}
              {comparisonBlocks.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-lg font-bold text-gray-900 mb-4">Comparison Analysis</h4>
                  <div className="space-y-4">
                    {comparisonBlocks.map(block => (
                      <div key={block.id} className="bg-white rounded-xl shadow-lg p-4 border border-gray-200">
                        <div className="flex justify-between items-center mb-4 cursor-pointer" onClick={() => toggleComparisonBlock(block.id)}>
                          <div className="font-bold text-gray-900">
                            <strong>{block.name}</strong> — Comparison Graph
                          </div>
                          <div className="flex gap-2">
                            <button className="bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded text-sm">
                              {block.collapsed ? '►' : '▼'}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                removeComparisonBlock(block.id)
                              }}
                              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                            >
                              🗑
                            </button>
                          </div>
                        </div>
                        
                        {!block.collapsed && (
                          <div className="space-y-4">
                            <img
                              src={block.image}
                              alt={block.name}
                              className="w-full h-48 object-cover rounded-lg"
                            />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <canvas id={`donut_${block.id}`} style={{ maxHeight: '200px' }}></canvas>
                              </div>
                              <div>
                                <canvas id={`bar_${block.id}`} style={{ maxHeight: '200px' }}></canvas>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Soil Library */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Soil Type & Characteristics</h3>
              
              {/* Search */}
              <div className="mb-4">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search soil type or property"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Soil Types List */}
              <div className="space-y-4">
                {filteredSoilTypes.map((soil, index) => (
                  <div
                    key={index}
                    onClick={() => handleSoilTypeClick(soil)}
                    className="flex gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 hover:border-green-500 transition-all"
                  >
                    <img
                      src={soil.image}
                      alt={soil.name}
                      className="w-20 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <div className="font-bold text-gray-900">{soil.name}</div>
                      <div className="text-sm text-gray-600">{soil.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SoilAnalysis
