import React, { useState, useEffect } from 'react'

const FarmManagement = () => {
  const [activeTab, setActiveTab] = useState('tasks')
  const [tasks, setTasks] = useState([])
  const [inventory, setInventory] = useState([])
  const [records, setRecords] = useState([])
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    category: 'planting'
  })
  const [newInventory, setNewInventory] = useState({
    name: '',
    quantity: '',
    unit: '',
    category: 'seeds'
  })
  const [newRecord, setNewRecord] = useState({
    date: '',
    activity: '',
    notes: '',
    crop: '',
    area: ''
  })

  useEffect(() => {
    // Load data from localStorage
    const savedTasks = localStorage.getItem('farmTasks')
    const savedInventory = localStorage.getItem('farmInventory')
    const savedRecords = localStorage.getItem('farmRecords')

    if (savedTasks) setTasks(JSON.parse(savedTasks))
    if (savedInventory) setInventory(JSON.parse(savedInventory))
    if (savedRecords) setRecords(JSON.parse(savedRecords))

    // Initialize with sample data if empty
    if (!savedTasks) {
      setTasks([
        {
          id: 1,
          title: 'Apply fertilizer to rice field',
          description: 'Apply NPK fertilizer as per soil test recommendations',
          priority: 'high',
          dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          category: 'fertilizing',
          completed: false
        },
        {
          id: 2,
          title: 'Check irrigation system',
          description: 'Inspect drip irrigation for any leaks or blockages',
          priority: 'medium',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          category: 'irrigation',
          completed: false
        }
      ])
    }

    if (!savedInventory) {
      setInventory([
        { id: 1, name: 'Rice Seeds', quantity: 50, unit: 'kg', category: 'seeds' },
        { id: 2, name: 'NPK Fertilizer', quantity: 200, unit: 'kg', category: 'fertilizer' },
        { id: 3, name: 'Pesticide', quantity: 5, unit: 'liters', category: 'pesticide' }
      ])
    }
  }, [])

  const handleTaskSubmit = (e) => {
    e.preventDefault()
    const task = {
      id: Date.now(),
      ...newTask,
      completed: false
    }
    const updatedTasks = [...tasks, task]
    setTasks(updatedTasks)
    localStorage.setItem('farmTasks', JSON.stringify(updatedTasks))
    
    setNewTask({
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      category: 'planting'
    })
  }

  const handleInventorySubmit = (e) => {
    e.preventDefault()
    const item = {
      id: Date.now(),
      ...newInventory
    }
    const updatedInventory = [...inventory, item]
    setInventory(updatedInventory)
    localStorage.setItem('farmInventory', JSON.stringify(updatedInventory))
    
    setNewInventory({
      name: '',
      quantity: '',
      unit: '',
      category: 'seeds'
    })
  }

  const handleRecordSubmit = (e) => {
    e.preventDefault()
    const record = {
      id: Date.now(),
      ...newRecord
    }
    const updatedRecords = [...records, record]
    setRecords(updatedRecords)
    localStorage.setItem('farmRecords', JSON.stringify(updatedRecords))
    
    setNewRecord({
      date: '',
      activity: '',
      notes: '',
      crop: '',
      area: ''
    })
  }

  const toggleTaskComplete = (taskId) => {
    const updatedTasks = tasks.map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    )
    setTasks(updatedTasks)
    localStorage.setItem('farmTasks', JSON.stringify(updatedTasks))
  }

  const deleteTask = (taskId) => {
    const updatedTasks = tasks.filter(task => task.id !== taskId)
    setTasks(updatedTasks)
    localStorage.setItem('farmTasks', JSON.stringify(updatedTasks))
  }

  const deleteInventoryItem = (itemId) => {
    const updatedInventory = inventory.filter(item => item.id !== itemId)
    setInventory(updatedInventory)
    localStorage.setItem('farmInventory', JSON.stringify(updatedInventory))
  }

  const deleteRecord = (recordId) => {
    const updatedRecords = records.filter(record => record.id !== recordId)
    setRecords(updatedRecords)
    localStorage.setItem('farmRecords', JSON.stringify(updatedRecords))
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'low': return 'bg-green-100 text-green-700 border-green-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'planting': return '🌱'
      case 'irrigation': return '💧'
      case 'fertilizing': return '🌾'
      case 'harvesting': return '🌾'
      case 'pesticide': return '🐛'
      case 'maintenance': return '🔧'
      default: return '📋'
    }
  }

  const getInventoryCategoryIcon = (category) => {
    switch (category) {
      case 'seeds': return '🌱'
      case 'fertilizer': return '🌾'
      case 'pesticide': return '🐛'
      case 'tools': return '🔧'
      case 'equipment': return '🚜'
      default: return '📦'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🚜 Farm Management Tools
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Complete farm management system with task scheduling, inventory tracking, and activity logging
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-lg p-1 mb-8">
          <div className="flex flex-wrap">
            {[
              { id: 'tasks', label: 'Tasks', icon: '📋' },
              { id: 'inventory', label: 'Inventory', icon: '📦' },
              { id: 'records', label: 'Farm Records', icon: '📊' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[120px] px-4 py-3 rounded-lg font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tasks Tab */}
        {activeTab === 'tasks' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Add Task Form */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Task</h3>
                <form onSubmit={handleTaskSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Task Title
                    </label>
                    <input
                      type="text"
                      value={newTask.title}
                      onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={newTask.description}
                      onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-vertical"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Priority
                      </label>
                      <select
                        value={newTask.priority}
                        onChange={(e) => setNewTask(prev => ({ ...prev, priority: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Due Date
                      </label>
                      <input
                        type="date"
                        value={newTask.dueDate}
                        onChange={(e) => setNewTask(prev => ({ ...prev, dueDate: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                      value={newTask.category}
                      onChange={(e) => setNewTask(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="planting">Planting</option>
                      <option value="irrigation">Irrigation</option>
                      <option value="fertilizing">Fertilizing</option>
                      <option value="pesticide">Pesticide Application</option>
                      <option value="harvesting">Harvesting</option>
                      <option value="maintenance">Maintenance</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105"
                  >
                    + Add Task
                  </button>
                </form>
              </div>
            </div>

            {/* Tasks List */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Farm Tasks</h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {tasks.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      No tasks yet. Add your first task!
                    </div>
                  ) : (
                    tasks.map(task => (
                      <div key={task.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3 flex-1">
                            <input
                              type="checkbox"
                              checked={task.completed}
                              onChange={() => toggleTaskComplete(task.id)}
                              className="mt-1"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-xl">{getCategoryIcon(task.category)}</span>
                                <h4 className={`font-semibold ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                                  {task.title}
                                </h4>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                                  {task.priority}
                                </span>
                              </div>
                              {task.description && (
                                <p className={`text-sm text-gray-600 mb-2 ${task.completed ? 'line-through' : ''}`}>
                                  {task.description}
                                </p>
                              )}
                              <div className="flex gap-4 text-sm text-gray-500">
                                <span>📅 {task.dueDate}</span>
                                <span>🏷️ {task.category}</span>
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="text-red-500 hover:text-red-700 p-2"
                          >
                            🗑
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Inventory Tab */}
        {activeTab === 'inventory' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Add Inventory Form */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Add Inventory Item</h3>
                <form onSubmit={handleInventorySubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Item Name
                    </label>
                    <input
                      type="text"
                      value={newInventory.name}
                      onChange={(e) => setNewInventory(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Quantity
                      </label>
                      <input
                        type="number"
                        value={newInventory.quantity}
                        onChange={(e) => setNewInventory(prev => ({ ...prev, quantity: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Unit
                      </label>
                      <input
                        type="text"
                        value={newInventory.unit}
                        onChange={(e) => setNewInventory(prev => ({ ...prev, unit: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="kg, liters, etc."
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                      value={newInventory.category}
                      onChange={(e) => setNewInventory(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="seeds">Seeds</option>
                      <option value="fertilizer">Fertilizer</option>
                      <option value="pesticide">Pesticide</option>
                      <option value="tools">Tools</option>
                      <option value="equipment">Equipment</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105"
                  >
                    + Add Item
                  </button>
                </form>
              </div>
            </div>

            {/* Inventory List */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Farm Inventory</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {inventory.length === 0 ? (
                    <div className="col-span-2 text-center py-8 text-gray-500">
                      No inventory items yet. Add your first item!
                    </div>
                  ) : (
                    inventory.map(item => (
                      <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{getInventoryCategoryIcon(item.category)}</span>
                            <h4 className="font-semibold text-gray-900">{item.name}</h4>
                          </div>
                          <button
                            onClick={() => deleteInventoryItem(item.id)}
                            className="text-red-500 hover:text-red-700 p-2"
                          >
                            🗑
                          </button>
                        </div>
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Quantity:</span>
                            <span className="font-medium">{item.quantity} {item.unit}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Category:</span>
                            <span className="font-medium capitalize">{item.category}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Records Tab */}
        {activeTab === 'records' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Add Record Form */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Add Farm Record</h3>
                <form onSubmit={handleRecordSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date
                    </label>
                    <input
                      type="date"
                      value={newRecord.date}
                      onChange={(e) => setNewRecord(prev => ({ ...prev, date: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Activity
                    </label>
                    <select
                      value={newRecord.activity}
                      onChange={(e) => setNewRecord(prev => ({ ...prev, activity: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select activity</option>
                      <option value="planting">Planting</option>
                      <option value="fertilizing">Fertilizing</option>
                      <option value="irrigation">Irrigation</option>
                      <option value="harvesting">Harvesting</option>
                      <option value="pesticide">Pesticide Application</option>
                      <option value="soil_test">Soil Testing</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Crop
                      </label>
                      <input
                        type="text"
                        value={newRecord.crop}
                        onChange={(e) => setNewRecord(prev => ({ ...prev, crop: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="e.g., Rice"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Area (hectares)
                      </label>
                      <input
                        type="number"
                        value={newRecord.area}
                        onChange={(e) => setNewRecord(prev => ({ ...prev, area: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        step="0.1"
                        placeholder="e.g., 2.5"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notes
                    </label>
                    <textarea
                      value={newRecord.notes}
                      onChange={(e) => setNewRecord(prev => ({ ...prev, notes: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-vertical"
                      rows={3}
                      placeholder="Additional notes about this activity..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105"
                  >
                    + Add Record
                  </button>
                </form>
              </div>
            </div>

            {/* Records List */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Farm Activity Records</h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {records.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      No farm records yet. Add your first record!
                    </div>
                  ) : (
                    records.map(record => (
                      <div key={record.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xl">📊</span>
                              <h4 className="font-semibold text-gray-900 capitalize">{record.activity}</h4>
                            </div>
                            <div className="flex gap-4 text-sm text-gray-500">
                              <span>📅 {record.date}</span>
                              {record.crop && <span>🌾 {record.crop}</span>}
                              {record.area && <span>📏 {record.area} ha</span>}
                            </div>
                          </div>
                          <button
                            onClick={() => deleteRecord(record.id)}
                            className="text-red-500 hover:text-red-700 p-2"
                          >
                            🗑
                          </button>
                        </div>
                        {record.notes && (
                          <p className="text-sm text-gray-600 bg-gray-50 rounded p-2">
                            {record.notes}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default FarmManagement
