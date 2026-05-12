import React, { useState, useEffect } from 'react'

const Subsidies = () => {
  const [subsidies, setSubsidies] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedState, setSelectedState] = useState('all')

  const categories = [
    { id: 'all', name: 'All Schemes' },
    { id: 'seeds', name: 'Seeds & Planting' },
    { id: 'fertilizers', name: 'Fertilizers & Nutrients' },
    { id: 'equipment', name: 'Farm Equipment' },
    { id: 'irrigation', name: 'Irrigation' },
    { id: 'insurance', name: 'Crop Insurance' },
    { id: 'organic', name: 'Organic Farming' }
  ]

  const states = [
    { id: 'all', name: 'All States' },
    { id: 'odisha', name: 'Odisha' },
    { id: 'bihar', name: 'Bihar' },
    { id: 'westbengal', name: 'West Bengal' },
    { id: 'punjab', name: 'Punjab' },
    { id: 'haryana', name: 'Haryana' },
    { id: 'uttarpradesh', name: 'Uttar Pradesh' },
    { id: 'madhyapradesh', name: 'Madhya Pradesh' }
  ]

  useEffect(() => {
    // Load mock subsidy data
    setSubsidies([
      {
        id: 1,
        title: 'PM-Kisan Samman Nidhi (PM-KISAN)',
        category: 'seeds',
        state: 'all',
        description: 'Direct income support of ₹6,000 per year to small and marginal farmers',
        eligibility: 'Small and marginal farmers with cultivable land up to 2 hectares',
        benefit: '₹6,000 per year',
        deadline: '2024-12-31',
        status: 'active',
        applyLink: '#',
        documents: ['Aadhaar Card', 'Land Records', 'Bank Account Details'],
        icon: '💰'
      },
      {
        id: 2,
        title: 'Pradhan Mantri Krishi Sinchai Yojana (PMKSY)',
        category: 'irrigation',
        state: 'all',
        description: 'Per More Crop Per Drop (PMKSY) scheme for promoting efficient water use',
        eligibility: 'Farmers with agricultural land and access to water source',
        benefit: 'Up to 55% subsidy for micro-irrigation',
        deadline: '2024-11-30',
        status: 'active',
        applyLink: '#',
        documents: ['Land Records', 'Aadhaar Card', 'Bank Account', 'Water Source Proof'],
        icon: '💧'
      },
      {
        id: 3,
        title: 'Soil Health Card Scheme',
        category: 'fertilizers',
        state: 'all',
        description: 'Issue soil health cards to farmers after soil testing',
        eligibility: 'All farmers with agricultural land',
        benefit: 'Free soil testing and fertilizer recommendations',
        deadline: 'Ongoing',
        status: 'active',
        applyLink: '#',
        documents: ['Land Records', 'Aadhaar Card', 'Identity Proof'],
        icon: '🌱'
      },
      {
        id: 4,
        title: 'National Food Security Mission (NFSM)',
        category: 'organic',
        state: 'all',
        description: 'Promote organic farming and provide financial assistance',
        eligibility: 'Farmers practicing or willing to adopt organic farming',
        benefit: '₹25,000 per hectare for 3 years for organic inputs',
        deadline: '2024-10-31',
        status: 'active',
        applyLink: '#',
        documents: ['Land Records', 'Aadhaar Card', 'Organic Certification (if any)'],
        icon: '🌿'
      },
      {
        id: 5,
        title: 'Custom Hiring Centres (CHC)',
        category: 'equipment',
        state: 'all',
        description: 'Establish machinery hiring centers for small farmers',
        eligibility: 'Groups of farmers or agricultural entrepreneurs',
        benefit: 'Up to 40% subsidy for agricultural machinery',
        deadline: '2024-09-30',
        status: 'active',
        applyLink: '#',
        documents: ['Land Records', 'Aadhaar Card', 'Business Plan', 'Bank Account'],
        icon: '🚜'
      },
      {
        id: 6,
        title: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
        category: 'insurance',
        state: 'all',
        description: 'Crop insurance scheme to provide financial support to farmers',
        eligibility: 'All farmers growing notified crops',
        benefit: 'Insurance coverage up to ₹2 lakh per farmer',
        deadline: 'Varies by crop season',
        status: 'active',
        applyLink: '#',
        documents: ['Land Records', 'Aadhaar Card', 'Bank Account', 'Crop Details'],
        icon: '🛡️'
      },
      {
        id: 7,
        title: 'Odisha Green Mission Scheme',
        category: 'organic',
        state: 'odisha',
        description: 'Promote organic farming in Odisha state',
        eligibility: 'Farmers in Odisha practicing organic farming',
        benefit: '₹50,000 per hectare for organic certification',
        deadline: '2024-11-15',
        status: 'active',
        applyLink: '#',
        documents: ['Land Records', 'Aadhaar Card', 'Organic Certificate', 'Odisha Residency Proof'],
        icon: '🌿'
      },
      {
        id: 8,
        title: 'Bihar Agriculture Subsidy Portal',
        category: 'equipment',
        state: 'bihar',
        description: 'Subsidy for agricultural equipment and machinery in Bihar',
        eligibility: 'Farmers in Bihar with valid land records',
        benefit: 'Up to 50% subsidy on farm machinery',
        deadline: '2024-10-31',
        status: 'active',
        applyLink: '#',
        documents: ['Land Records', 'Aadhaar Card', 'Bank Account', 'Residence Certificate'],
        icon: '🚜'
      }
    ])
  }, [])

  const filteredSubsidies = subsidies.filter(subsidy => {
    const matchesSearch = subsidy.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         subsidy.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || subsidy.category === selectedCategory
    const matchesState = selectedState === 'all' || subsidy.state === selectedState
    
    return matchesSearch && matchesCategory && matchesState
  })

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700 border-green-200'
      case 'closed': return 'bg-red-100 text-red-700 border-red-200'
      case 'upcoming': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return '🟢 Active'
      case 'closed': return '🔴 Closed'
      case 'upcoming': return '🟡 Upcoming'
      default: return status
    }
  }

  const handleApply = (subsidy) => {
    alert(`Application started for: ${subsidy.title}\n\nRequired Documents:\n${subsidy.documents.join('\n')}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🏛️ Government Subsidies & Schemes
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Access all available agricultural subsidies • Central & state schemes • Easy application process
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search subsidies by name or description..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                {states.map(state => (
                  <option key={state.id} value={state.id}>
                    {state.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Subsidies Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSubsidies.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <div className="text-6xl mb-4 opacity-50">🔍</div>
              <div className="text-xl font-semibold text-gray-900 mb-2">No subsidies found</div>
              <div className="text-gray-600">Try adjusting your search or filters</div>
            </div>
          ) : (
            filteredSubsidies.map(subsidy => (
              <div key={subsidy.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-2xl">{subsidy.icon}</span>
                        <h3 className="text-xl font-bold">{subsidy.title}</h3>
                      </div>
                      <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(subsidy.status)}`}>
                        {getStatusText(subsidy.status)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  {/* Description */}
                  <p className="text-gray-700 mb-4 line-clamp-3">{subsidy.description}</p>

                  {/* Key Details */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-start gap-2">
                      <span className="text-green-600 mt-1">👥</span>
                      <div>
                        <div className="text-sm font-medium text-gray-900">Eligibility:</div>
                        <div className="text-sm text-gray-600">{subsidy.eligibility}</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="text-green-600 mt-1">💰</span>
                      <div>
                        <div className="text-sm font-medium text-gray-900">Benefit:</div>
                        <div className="text-sm text-gray-600">{subsidy.benefit}</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="text-green-600 mt-1">📅</span>
                      <div>
                        <div className="text-sm font-medium text-gray-900">Deadline:</div>
                        <div className="text-sm text-gray-600">{subsidy.deadline}</div>
                      </div>
                    </div>
                  </div>

                  {/* Required Documents */}
                  <div className="mb-4">
                    <div className="text-sm font-medium text-gray-900 mb-2">Required Documents:</div>
                    <div className="flex flex-wrap gap-2">
                      {subsidy.documents.map((doc, index) => (
                        <span key={index} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                          {doc}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Apply Button */}
                  <button
                    onClick={() => handleApply(subsidy)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105"
                  >
                    Apply Now
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Help Section */}
        <div className="bg-white rounded-xl shadow-lg p-8 mt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Need Help with Applications?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-4xl mb-3">📞</div>
              <h3 className="font-bold text-gray-900 mb-2">Helpline</h3>
              <p className="text-gray-600 text-sm">Call our subsidy helpline for assistance</p>
              <div className="text-primary-600 font-medium mt-2">1800-180-1555</div>
            </div>
            
            <div className="text-center">
              <div className="text-4xl mb-3">💬</div>
              <h3 className="font-bold text-gray-900 mb-2">Online Support</h3>
              <p className="text-gray-600 text-sm">Chat with our experts for guidance</p>
              <button className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium mt-2 transition-all">
                Start Chat
              </button>
            </div>
            
            <div className="text-center">
              <div className="text-4xl mb-3">📍</div>
              <h3 className="font-bold text-gray-900 mb-2">Visit Center</h3>
              <p className="text-gray-600 text-sm">Visit nearest agricultural office</p>
              <button className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium mt-2 transition-all">
                Find Centers
              </button>
            </div>
          </div>
        </div>

        {/* Important Notice */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mt-8">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <h3 className="font-bold text-yellow-700 mb-2">Important Notice</h3>
              <p className="text-yellow-700 text-sm">
                Please verify all subsidy information from official government websites before applying. 
                Beware of fraudulent agents demanding money for subsidy applications. 
                All legitimate government subsidies are free of charge.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Subsidies
