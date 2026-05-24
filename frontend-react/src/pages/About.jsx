import React from 'react'

const About = () => {
  const teamMembers = [
    {
      name: "Ms Shivani Kumari",
      role: "Chief Executive Officer",
      image: "../src/assets/images/hero/shivga.jpeg",
      description: "2+ years of experience in agricultural research and AI applications"
    },
    {
      name: "Ms Shreya Dwivedi",
      role: "Lead Data Scientist",
      image: "../src/assets/images/hero/dwivedi.jpeg",
      description: "Specializing in machine learning for crop yield prediction"
    },
    {
      name: "Mr Piyush Bopche",
      role: "Senior Agricultural Engineer",
      image: "../src/assets/images/hero/bopche.jpeg",
      description: "Expert in precision farming and irrigation systems"
    },
    {
      name: "Ms Rimjhim Kumari",
      role: "Lead Machine Learning Engineer",
      image: "../src/assets/images/hero/kumari.jpeg",
      description: "Specializing in machine learning"
    },
  ]

  const achievements = [
    {
      icon: "🏆",
      title: "50,000+ Farmers Helped",
      description: "Empowering farmers across 15 states in India"
    },
    {
      icon: "🎯",
      title: "95% Prediction Accuracy",
      description: "Industry-leading accuracy in crop yield predictions"
    },
    {
      icon: "🌾",
      title: "1M+ Acres Analyzed",
      description: "Comprehensive analysis of agricultural land"
    },
    {
      icon: "🔬",
      title: "AI-Driven Solutions",
      description: "Cutting-edge machine learning models"
    }
  ]

  const features = [
    {
      icon: "🤖",
      title: "AI-Powered Predictions",
      description: "Advanced machine learning algorithms provide accurate crop yield predictions based on historical data, weather patterns, and soil conditions."
    },
    {
      icon: "🌤️",
      title: "Real-Time Weather Updates",
      description: "Get instant weather forecasts and farming recommendations tailored to your specific location and crop type."
    },
    {
      icon: "💰",
      title: "Market Intelligence",
      description: "Access real-time market prices, trend analysis, and insights to make informed selling decisions."
    },
    {
      icon: "🐛",
      title: "Pest Detection",
      description: "AI-powered pest and disease identification with instant treatment recommendations."
    },
    {
      icon: "🌱",
      title: "Soil Health Analysis",
      description: "Comprehensive soil testing and fertilizer recommendations for optimal crop growth."
    },
    {
      icon: "💧",
      title: "Smart Irrigation",
      description: "Optimize water usage with intelligent irrigation scheduling based on weather and soil moisture."
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            About KrishiMitra AI
          </h1>
          <p className="text-xl md:text-2xl max-w-4xl mx-auto mb-8">
            Revolutionizing Indian agriculture with artificial intelligence and data-driven farming solutions
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/contact"
              className="bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 rounded-lg font-bold text-lg transition-all transform hover:scale-105"
            >
              Contact Us
            </a>
            <a
              href="/signup"
              className="border-2 border-white text-white hover:bg-white hover:text-primary-600 px-8 py-3 rounded-lg font-bold text-lg transition-all"
            >
              Get Started
            </a>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Our Mission
            </h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto">
              To empower Indian farmers with cutting-edge AI technology, enabling data-driven decisions 
              that increase productivity, reduce costs, and promote sustainable farming practices.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">
                🌾
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Empower Farmers</h3>
              <p className="text-gray-600">
                Provide farmers with accessible AI tools and insights to make informed decisions
              </p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">
                📊
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Data-Driven Farming</h3>
              <p className="text-gray-600">
                Transform traditional farming with accurate predictions and real-time analytics
              </p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">
                🌱
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Sustainable Agriculture</h3>
              <p className="text-gray-600">
                Promote eco-friendly practices that preserve soil health and water resources
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              What We Offer
            </h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto">
              Comprehensive agricultural solutions powered by artificial intelligence
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-gray-50 rounded-xl p-8 hover:shadow-lg transition-all">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Achievements Section */}
      <section className="py-20 bg-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Our Impact
            </h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto">
              Making a real difference in Indian agriculture
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {achievements.map((achievement, index) => (
              <div key={index} className="text-center">
                <div className="text-5xl mb-4">{achievement.icon}</div>
                <h3 className="text-2xl font-bold text-primary-600 mb-2">{achievement.title}</h3>
                <p className="text-gray-600">{achievement.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Our Team
            </h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto">
              Meet the experts behind KrishiMitra AI
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {teamMembers.map((member, index) => (
              <div key={index} className="text-center">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-32 h-32 rounded-full mx-auto mb-2  object-cover object-top"
                />
                <h3 className="text-xl font-bold text-gray-900 mb-2">{member.name}</h3>
                <p className="text-primary-600 font-medium mb-3">{member.role}</p>
                <p className="text-gray-600">{member.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Join the Agricultural Revolution
          </h2>
          <p className="text-xl mb-8 text-primary-100">
            Be part of thousands of farmers transforming their agriculture with AI technology
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/signup"
              className="bg-white text-primary-600 hover:bg-gray-100 px-8 py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-105"
            >
              Start Free Trial
            </a>
            <a
              href="/contact"
              className="border-2 border-white text-white hover:bg-white hover:text-primary-600 px-8 py-4 rounded-lg font-bold text-lg transition-all"
            >
              Schedule Demo
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About
