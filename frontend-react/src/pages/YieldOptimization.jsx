import React, { useState, useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const YieldOptimization = () => {
  const [uploadedFile, setUploadedFile] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [recommendations, setRecommendations] = useState([
    'Upload data and press Analyze.'
  ])
  const [chartData, setChartData] = useState({
    line: {
      labels: ['Early', 'Optimise', 'Middle', 'Recover', 'Mature'],
      values: [5, 12, 18, 22, 28]
    },
    uptake: {
      labels: ['Nitrogen', 'Magnesium', 'Zinc', 'Copper'],
      values: [30, 7.5, 25, 3]
    },
    water: {
      labels: ['Irrigation A', 'Irrigation B', 'Irrigation C'],
      values: [12, 30, 36]
    }
  })
  const [comparisonBlocks, setComparisonBlocks] = useState([])
  
  const lineCanvasRef = useRef(null)
  const uptakeCanvasRef = useRef(null)
  const waterCanvasRef = useRef(null)
  const lineChartInstanceRef = useRef(null)
  const uptakeChartInstanceRef = useRef(null)
  const waterChartInstanceRef = useRef(null)
  const fileInputRef = useRef(null)

  const scenarios = [
    {
      name: 'Baseline',
      desc: 'Current inputs & schedule',
      image: 'https://plus.unsplash.com/premium_photo-1664303828953-3e8ef4ac44e2?q=80&w=2071&auto=format&fit=crop'
    },
    {
      name: 'Optimized - Water',
      desc: 'Improved irrigation timing',
      image: 'https://plus.unsplash.com/premium_photo-1661818305309-dd2145095cb2?q=80&w=2070&auto=format&fit=crop'
    },
    {
      name: 'Optimized - Fertilizer',
      desc: 'Targeted NPK schedule',
      image: 'https://media.istockphoto.com/id/1850451475/photo/chemical-fertilizers-nitrogen-phosphate-potassium.jpg?s=2048x2048&w=is&k=20&c=XnLJaCU62IVc8ZHFjuCWaxPjQuBpDhwMp7Jso03PpzA='
    },
    {
      name: 'Best Practice Mix',
      desc: 'Irrigation + Fertilizer optimized',
      image: 'https://plus.unsplash.com/premium_photo-1731356517948-ee7b9122a1fc?q=80&w=1333&auto=format&fit=crop'
    }
  ]

  useEffect(() => {
    createMainCharts()

    return () => {
      lineChartInstanceRef.current?.destroy()
      uptakeChartInstanceRef.current?.destroy()
      waterChartInstanceRef.current?.destroy()
    }
  }, [chartData])

  const createMainCharts = () => {
    // destroy existing instances before re-creating
    lineChartInstanceRef.current?.destroy()
    uptakeChartInstanceRef.current?.destroy()
    waterChartInstanceRef.current?.destroy()

    const lineCtx = lineCanvasRef.current?.getContext('2d')
    if (lineCtx) {
      lineChartInstanceRef.current = new Chart(lineCtx, {
        type: 'line',
        data: {
          labels: chartData.line.labels,
          datasets: [{
            label: 'Projected Yield',
            data: chartData.line.values,
            borderColor: '#2FA84F',
            backgroundColor: 'rgba(47, 168, 79, 0.08)',
            tension: 0.25,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true }
          },
          plugins: {
            legend: { display: false }
          }
        }
      })
    }

    const uptakeCtx = uptakeCanvasRef.current?.getContext('2d')
    if (uptakeCtx) {
      uptakeChartInstanceRef.current = new Chart(uptakeCtx, {
        type: 'bar',
        data: {
          labels: chartData.uptake.labels,
          datasets: [{
            data: chartData.uptake.values,
            backgroundColor: '#2FA84F'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true }
          },
          plugins: {
            legend: { display: false }
          }
        }
      })
    }

    const waterCtx = waterCanvasRef.current?.getContext('2d')
    if (waterCtx) {
      waterChartInstanceRef.current = new Chart(waterCtx, {
        type: 'bar',
        data: {
          labels: chartData.water.labels,
          datasets: [{
            data: chartData.water.values,
            backgroundColor: '#4C9AFF'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true }
          },
          plugins: {
            legend: { display: false }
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
    
    // Simulate API call with dynamic data
    setTimeout(() => {
      const labels = ['Early', 'Optimise', 'Middle', 'Recover', 'Mature']
      const baseline = labels.map((_, i) => Math.round((5 + i * 5) + Math.random() * 6))
      
      const nutrients = ['Nitrogen', 'Magnesium', 'Zinc', 'Copper']
      const uptakeBase = nutrients.map(() => +(5 + Math.random() * 30).toFixed(1))
      
      const waterLabels = ['Irrigation A', 'Irrigation B', 'Irrigation C']
      const waterBase = waterLabels.map(() => +(10 + Math.random() * 30).toFixed(1))

      // Update charts
      setChartData({
        line: { labels, values: baseline },
        uptake: { labels: nutrients, values: uptakeBase },
        water: { labels: waterLabels, values: waterBase }
      })

      // Update recommendations
      setRecommendations([
        'Implement smart irrigation schedule (start week 2)',
        'Apply 20-10-10 NPK fertilizer at recommended dosage (week 6)',
        'Monitor soil moisture daily; use drip if possible',
        'Projected harvest window: Sep 15 - Sep 30'
      ])

      setIsAnalyzing(false)
    }, 2000)
  }

  const handleScenarioClick = (scenario) => {
    // Generate scenario-specific data
    const seed = scenario.name.length
    const labels = ['Early', 'Optimise', 'Middle', 'Recover', 'Mature']
    const base = labels.map((_, i) => Math.round((5 + i * 5) + ((seed % 7) + i) * 1.4))
    const alt1 = base.map(v => Math.round(v * (1 + 0.10 + (seed % 5) / 50)))
    const alt2 = base.map(v => Math.round(v * (1 + 0.05 + (seed % 3) / 70)))

    const nutrients = ['Nitrogen', 'Magnesium', 'Zinc', 'Copper']
    const uptakeValues = nutrients.map((_, i) => +(8 + seed % 10 + i * 2 + Math.random() * 6).toFixed(1))

    const waterLabels = ['Schedule A', 'Schedule B', 'Schedule C']
    const waterValues = waterLabels.map((_, i) => +(12 + seed % 8 + i * 6 + Math.random() * 8).toFixed(1))

    // Update main charts
    setChartData({
      line: { labels, values: base },
      uptake: { labels: nutrients, values: uptakeValues },
      water: { labels: waterLabels, values: waterValues }
    })

    // Update recommendations
    setRecommendations([
      `Scenario: ${scenario.name}`,
      'Adopt irrigation timing adjustments.',
      'Adjust fertiliser according to soil test.',
      'Monitor and record yield weekly.'
    ])

    // Add comparison block
    addComparisonBlockAllCharts(scenario.name, scenario.image, labels, base, alt1, alt2, nutrients, uptakeValues, waterLabels, waterValues)
  }

  const addComparisonBlockAllCharts = (title, imgURL, lineLabels, baseLine, altLine1, altLine2, uptLabels, uptVals, wLabels, wVals) => {
    const id = Date.now()
    const newBlock = {
      id,
      name: title,
      image: imgURL,
      lineLabels,
      baseLine,
      altLine1,
      altLine2,
      uptLabels,
      uptVals,
      wLabels,
      wVals,
      collapsed: false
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

  const resetAll = () => {
    setUploadedFile(null)
    setChartData({
      line: {
        labels: ['Early', 'Optimise', 'Middle', 'Recover', 'Mature'],
        values: [5, 12, 18, 22, 28]
      },
      uptake: {
        labels: ['Nitrogen', 'Magnesium', 'Zinc', 'Copper'],
        values: [30, 7.5, 25, 3]
      },
      water: {
        labels: ['Irrigation A', 'Irrigation B', 'Irrigation C'],
        values: [12, 30, 36]
      }
    })
    setRecommendations(['Upload data and press Analyze.'])
    setComparisonBlocks([])
  }

  const handleDownloadReport = () => {
    // This would use jsPDF in a real implementation
    alert('PDF download functionality would be implemented here')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            📈 Yield Optimization & Planning
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Upload farm data (CSV/PDF/Images) or use scenarios. Charts show projected yield and efficiency. 
            Click a scenario to create a comparison block (keeps previous blocks).
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Input */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Input Farm Data</h3>
              
              {/* Dropzone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-green-500 rounded-xl p-8 text-center cursor-pointer hover:bg-green-50 transition-all"
              >
                <div className="text-5xl mb-4">📤</div>
                <div className="text-lg font-bold text-gray-700 mb-2">
                  Drag & Drop farm data files
                </div>
                <div className="text-sm text-gray-500">
                  or click to browse • CSV / PDF / JPG
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.pdf,image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 mt-4">
                <button
                  onClick={analyze}
                  disabled={isAnalyzing}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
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
                    'Analyze Yield Potential'
                  )}
                </button>
                <button
                  onClick={resetAll}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-lg transition-all"
                >
                  Reset
                </button>
              </div>

              <div className="mt-4 text-sm text-gray-500">
                Tip: For demo this page generates example outputs. In production connect analyze() to your backend.
              </div>
            </div>
          </div>

          {/* Middle: Analysis */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Analysis Results</h3>

              {/* Preview Image */}
              <div className="bg-gray-100 rounded-xl overflow-hidden mb-4">
                <img
                  src="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?q=80&w=1400&auto=format&fit=crop"
                  alt="Yield Preview"
                  className="w-full h-64 object-cover"
                />
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="bg-white rounded-lg p-4">
                  <div className="h-64 relative">
                    <canvas ref={lineCanvasRef}></canvas>
                  </div>
                  <div className="text-sm text-gray-600 mt-2 text-center">
                    Projected Yield (kg/acre)
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4">
                  <div className="h-64 relative">
                    <canvas ref={uptakeCanvasRef}></canvas>
                  </div>
                  <div className="text-sm text-gray-600 mt-2 text-center">
                    Nutrient Uptake Efficiency (%)
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4">
                  <div className="h-64 relative">
                    <canvas ref={waterCanvasRef}></canvas>
                  </div>
                  <div className="text-sm text-gray-600 mt-2 text-center">
                    Water Usage Effectiveness (%)
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <div className="mb-4">
                <h4 className="text-lg font-bold text-gray-900 mb-2">Recommended Actions</h4>
                <ol className="space-y-2 text-gray-700">
                  {recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-green-600 font-bold">{index + 1}.</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Download Button */}
              <div className="flex gap-3">
                <button
                  onClick={handleDownloadReport}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-all"
                >
                  📄 Download Report
                </button>
              </div>

              {/* Comparison Area */}
              {comparisonBlocks.length > 0 && (
                <div className="mt-8">
                  <h4 className="text-lg font-bold text-gray-900 mb-4">Comparison Analysis</h4>
                  <div className="space-y-4">
                    {comparisonBlocks.map(block => (
                      <div key={block.id} className="bg-white rounded-xl shadow-lg p-4 border border-gray-200">
                        <div className="flex justify-between items-center mb-4 cursor-pointer" onClick={() => toggleComparisonBlock(block.id)}>
                          <div className="font-bold text-gray-900">
                            <strong>{block.name}</strong> — Comparison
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
                              🗑 Delete
                            </button>
                          </div>
                        </div>

                        {!block.collapsed && (
                          <div className="space-y-4">
                            <img
                              src={block.image}
                              alt={block.name}
                              className="w-full h-40 object-cover rounded-lg mb-4"
                            />
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div className="min-w-[250px]">
                                <canvas id={`line_comp_${block.id}`}></canvas>
                              </div>
                              <div className="min-w-[240px]">
                                <canvas id={`upt_comp_${block.id}`}></canvas>
                              </div>
                              <div className="min-w-[240px]">
                                <canvas id={`wat_comp_${block.id}`}></canvas>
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
        </div>

        {/* Right: Scenarios */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Input Scenarios</h3>
            
            <div className="space-y-4">
              {scenarios.map((scenario, index) => (
                <div
                  key={index}
                  onClick={() => handleScenarioClick(scenario)}
                  className="flex gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 hover:border-green-500 transition-all"
                >
                  <img
                    src={scenario.image}
                    alt={scenario.name}
                    className="w-20 h-16 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <div className="font-bold text-gray-900">{scenario.name}</div>
                    <div className="text-sm text-gray-600">{scenario.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default YieldOptimization
