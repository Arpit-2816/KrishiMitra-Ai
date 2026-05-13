import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'

// Layout Components
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import ChatbotWidget from './components/layout/ChatbotWidget'

// Pages
import Home from './pages/Home'
import About from './pages/About'
import Contact from './pages/Contact'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import CropPrediction from './pages/CropPrediction'
import WeatherForecast from './pages/WeatherForecast'
import MarketPrices from './pages/MarketPrices'
import PestDetection from './pages/PestDetection'
import SoilAnalysis from './pages/SoilAnalysis'
import YieldOptimization from './pages/YieldOptimization'
import Irrigation from './pages/Irrigation'
import FarmManagement from './pages/FarmManagement'
import Marketplace from './pages/Marketplace'
import Subsidies from './pages/Subsidies'

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return user ? children : <Navigate to="/login" replace />
}

// Layout Component
const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
      <ChatbotWidget />
    </div>
  )
}

function App() {
  return (
    <Layout>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/crop-prediction"
          element={
            <ProtectedRoute>
              <CropPrediction />
            </ProtectedRoute>
          }
        />
        <Route
          path="/weather-forecast"
          element={
            <ProtectedRoute>
              <WeatherForecast />
            </ProtectedRoute>
          }
        />
        <Route
          path="/market-prices"
          element={
            <ProtectedRoute>
              <MarketPrices />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pest-detection"
          element={
            <ProtectedRoute>
              <PestDetection />
            </ProtectedRoute>
          }
        />
        <Route
          path="/soil-analysis"
          element={
            <ProtectedRoute>
              <SoilAnalysis />
            </ProtectedRoute>
          }
        />
        <Route
          path="/yield-optimization"
          element={
            <ProtectedRoute>
              <YieldOptimization />
            </ProtectedRoute>
          }
        />
        <Route
          path="/irrigation"
          element={
            <ProtectedRoute>
              <Irrigation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/farm-management"
          element={
            <ProtectedRoute>
              <FarmManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/marketplace"
          element={
            <ProtectedRoute>
              <Marketplace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/subsidies"
          element={
            <ProtectedRoute>
              <Subsidies />
            </ProtectedRoute>
          }
        />

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default App