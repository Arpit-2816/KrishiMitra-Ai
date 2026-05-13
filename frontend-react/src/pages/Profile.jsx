import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../contexts/AuthContext'

const Profile = () => {
  const { user, updateUser } = useAuth()
  const [profileData, setProfileData] = useState({
    name: '',
    phone: '',
    location: '',
    size: '',
    crops: '',
    bio: '',
    state: '',
    district: '',
    ward: '',
    past: []
  })
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [photo, setPhoto] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return

    setProfileData({
      name: user.name || '',
      phone: user.phone_no || '',
      location: `${user.profile?.district || ''}${user.profile?.district && user.profile?.state ? ', ' : ''}${user.profile?.state || ''}`.trim(),
      size: user.profile?.farmSize || '',
      crops: user.profile?.crops || '',
      bio: user.profile?.bio || '',
      state: user.profile?.state || '',
      district: user.profile?.district || '',
      ward: user.profile?.ward || '',
      past: user.farmHistory?.map(item => ({
        year: item.year?.toString() || '',
        crop: item.crop || '',
        yield: item.yield || ''
      })) || []
    })
  }, [user])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setProfileData(prev => ({ ...prev, [name]: value }))
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhoto(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSave = async () => {
    setIsLoading(true)
    setError('')
    setMessage('')

    try {
      const payload = {
        name: profileData.name,
        profile: {
          location: profileData.location,
          farmSize: profileData.size,
          crops: profileData.crops,
          bio: profileData.bio,
          state: profileData.state,
          district: profileData.district,
          ward: profileData.ward
        },
        farmHistory: profileData.past.map((item) => ({
          year: Number(item.year) || new Date().getFullYear(),
          crop: item.crop,
          yield: item.yield
        }))
      }

      const response = await axios.put('/api/auth/profile', payload)

      if (response.data?.success) {
        setMessage('Profile updated successfully!')
        setIsEditing(false)
        updateUser(response.data.data.user)
      } else {
        setError(response.data?.message || 'Unable to update profile.')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile. Please try again.')
      console.error('Profile save error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    // Reset to original data
  }

  const addPastCrop = () => {
    const newCrop = {
      year: new Date().getFullYear().toString(),
      crop: '',
      yield: ''
    }
    setProfileData(prev => ({
      ...prev,
      past: [...prev.past, newCrop]
    }))
  }

  const updatePastCrop = (index, field, value) => {
    const updatedPast = [...profileData.past]
    updatedPast[index] = { ...updatedPast[index], [field]: value }
    setProfileData(prev => ({
      ...prev,
      past: updatedPast
    }))
  }

  const removePastCrop = (index) => {
    const updatedPast = profileData.past.filter((_, i) => i !== index)
    setProfileData(prev => ({
      ...prev,
      past: updatedPast
    }))
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            My Profile
          </h1>
          <p className="text-xl text-gray-600">
            Manage your farm information and track your agricultural journey
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              {/* Profile Photo */}
              <div className="text-center mb-6">
                <div className="relative inline-block">
                  <div className="w-32 h-32 bg-gray-200 rounded-full mx-auto mb-4 overflow-hidden">
                    {photo ? (
                      <img
                        src={photo}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl text-gray-400">
                        👨‍🌾
                      </div>
                    )}
                  </div>
                  {isEditing && (
                    <label className="absolute bottom-0 right-0 bg-primary-600 text-white p-2 rounded-full cursor-pointer hover:bg-primary-700 transition-colors">
                      📷
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                <h2 className="text-2xl font-bold text-gray-900">{profileData.name}</h2>
                <p className="text-gray-600">{profileData.location}</p>
              </div>

              {/* Quick Stats */}
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Phone</span>
                  <span className="font-medium">{profileData.phone}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Farm Size</span>
                  <span className="font-medium">{profileData.size}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Crops</span>
                  <span className="font-medium">{profileData.crops}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 space-y-3">
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105"
                  >
                    Edit Profile
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleSave}
                      disabled={isLoading}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Saving...
                        </>
                      ) : (
                        'Save Changes'
                      )}
                    </button>
                    <button
                      onClick={handleCancel}
                      className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-lg transition-all"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right: Profile Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Farm Information</h3>
              
              <div className="space-y-6">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={profileData.name}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                      !isEditing ? 'bg-gray-100 cursor-not-allowed border-gray-200' : 'border-gray-300'
                    }`}
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={profileData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                      !isEditing ? 'bg-gray-100 cursor-not-allowed border-gray-200' : 'border-gray-300'
                    }`}
                  />
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Farm Location
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={profileData.location}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                      !isEditing ? 'bg-gray-100 cursor-not-allowed border-gray-200' : 'border-gray-300'
                    }`}
                  />
                </div>

                {/* Farm Size */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Farm Size
                  </label>
                  <input
                    type="text"
                    name="size"
                    value={profileData.size}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                      !isEditing ? 'bg-gray-100 cursor-not-allowed border-gray-200' : 'border-gray-300'
                    }`}
                  />
                </div>

                {/* Crops */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Crops Grown
                  </label>
                  <input
                    type="text"
                    name="crops"
                    value={profileData.crops}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                      !isEditing ? 'bg-gray-100 cursor-not-allowed border-gray-200' : 'border-gray-300'
                    }`}
                  />
                </div>

                {/* Bio */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Farm Bio
                  </label>
                  <textarea
                    name="bio"
                    value={profileData.bio}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    rows={4}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-vertical ${
                      !isEditing ? 'bg-gray-100 cursor-not-allowed border-gray-200' : 'border-gray-300'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Past Crop History */}
            <div className="bg-white rounded-xl shadow-lg p-8 mt-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Past Crop History</h3>
                <button
                  onClick={addPastCrop}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all transform hover:scale-105"
                >
                  + Add Year
                </button>
              </div>

              <div className="space-y-4">
                {profileData.past.map((crop, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Year
                        </label>
                        <input
                          type="text"
                          value={crop.year}
                          onChange={(e) => updatePastCrop(index, 'year', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Crop
                        </label>
                        <input
                          type="text"
                          value={crop.crop}
                          onChange={(e) => updatePastCrop(index, 'crop', e.target.value)}
                          placeholder="e.g., Rice"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Yield (q/ha)
                        </label>
                        <input
                          type="text"
                          value={crop.yield}
                          onChange={(e) => updatePastCrop(index, 'yield', e.target.value)}
                          placeholder="e.g., 45"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                      </div>
                      <div className="flex items-end">
                        <button
                          onClick={() => removePastCrop(index)}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg text-sm font-medium transition-all"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {profileData.past.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No crop history added yet. Click "Add Year" to get started.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
