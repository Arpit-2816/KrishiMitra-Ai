const detectPest = async (req, res) => {
  try {
    // In production, this would use ML model for image analysis
    // For now, return mock detection data
    const { cropType, affectedArea, symptoms, weather, infestation } = req.body

    // Mock pest database
    const pestDB = {
      rice: {
        name: 'Brown Plant Hopper',
        sci: 'Nilaparvata lugens',
        sev: 'High',
        risk: 'Very High',
        loss: '30-40%',
        treat: [
          'Imidacloprid 17.8% SL @ 0.5ml/L',
          'Thiamethoxam 25% WG @ 0.2g/L',
          'Install light traps',
          'Proper water management'
        ],
        quick: 'Spray immediately. Drain water 2-3 days. Remove infested plants.'
      },
      tomato: {
        name: 'Fruit Borer',
        sci: 'Helicoverpa armigera',
        sev: 'Very High',
        risk: 'High',
        loss: '40-60%',
        treat: [
          'Emamectin Benzoate 5% @ 0.4g/L',
          'Spinosad 45% SC @ 0.3ml/L',
          'Pheromone traps @ 5/acre',
          'Remove infested fruits'
        ],
        quick: 'Critical! Spray at dusk. Check fruits daily. Bury damaged fruits.'
      },
      cotton: {
        name: 'Bollworm',
        sci: 'Helicoverpa armigera',
        sev: 'Very High',
        risk: 'High',
        loss: '50-70%',
        treat: [
          'Chlorantraniliprole 18.5% @ 0.3ml/L',
          'Profenofos 50% EC @ 2ml/L',
          'Pheromone traps',
          'Release Chrysoperla'
        ],
        quick: 'Emergency! Spray at flower stage. Daily monitoring. Handpick larvae.'
      },
      wheat: {
        name: 'Aphid',
        sci: 'Rhopalosiphum padi',
        sev: 'Medium',
        risk: 'High',
        loss: '20-30%',
        treat: [
          'Dimethoate 30% EC @ 2ml/L',
          'Imidacloprid @ 0.5ml/L',
          'Neem oil 3%',
          'Conserve ladybird beetles'
        ],
        quick: 'Spray water jet. Apply neem pesticide. Monitor for ants.'
      },
      maize: {
        name: 'Fall Armyworm',
        sci: 'Spodoptera frugiperda',
        sev: 'Very High',
        risk: 'High',
        loss: '35-50%',
        treat: [
          'Chlorantraniliprole @ 0.4ml/L',
          'Emamectin Benzoate @ 0.4g/L',
          'Spinosad @ 0.5ml/L',
          'Remove egg masses'
        ],
        quick: 'Inspect whorl daily. Apply sand/ash. Use pheromone traps.'
      }
    }

    const pest = pestDB[cropType] || {
      name: 'Common Pest',
      sci: 'Multiple species',
      sev: 'Medium',
      risk: 'Medium',
      loss: '15-25%',
      treat: [
        'Consult agricultural officer',
        'Organic pesticide',
        'Field sanitation',
        'Regular monitoring'
      ],
      quick: 'Take photos. Remove affected parts. Maintain hygiene.'
    }

    // Calculate confidence based on inputs
    let confidence = 75 + Math.floor(Math.random() * 20)
    if (symptoms) confidence += 5
    if (req.file) confidence += 5
    confidence = Math.min(98, confidence)

    const detection = {
      id: Date.now(),
      cropType,
      affectedArea,
      symptoms,
      weather,
      infestation,
      pest: {
        name: pest.name,
        sci: pest.sci,
        sev: pest.sev,
        risk: pest.risk,
        loss: pest.loss,
        treat: pest.treat,
        quick: pest.quick
      },
      confidence,
      timestamp: new Date().toISOString(),
      imageUrl: req.file ? `/uploads/pest_${Date.now()}.jpg` : null
    }

    res.status(200).json({
      success: true,
      data: detection,
      message: 'Pest detection completed successfully'
    })

  } catch (error) {
    console.error('Pest detection error:', error)
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    })
  }
}

const getDetectionHistory = async (req, res) => {
  try {
    const { userId, cropType, limit = 10 } = req.query

    // In production, fetch from database
    // For now, return mock history
    const history = [
      {
        id: 1,
        userId: '12345678901',
        cropType: 'rice',
        pestName: 'Brown Plant Hopper',
        confidence: 92.3,
        severity: 'High',
        timestamp: '2024-01-15T10:30:00Z',
        imageUrl: '/uploads/pest_1.jpg'
      },
      {
        id: 2,
        userId: '12345678901',
        cropType: 'tomato',
        pestName: 'Fruit Borer',
        confidence: 88.7,
        severity: 'Very High',
        timestamp: '2024-01-10T14:20:00Z',
        imageUrl: '/uploads/pest_2.jpg'
      }
    ]

    res.status(200).json({
      success: true,
      data: history,
      message: 'Detection history retrieved successfully'
    })

  } catch (error) {
    console.error('Get detection history error:', error)
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    })
  }
}

const saveDetection = async (req, res) => {
  try {
    const detectionData = req.body

    // In production, save to database
    // For now, just return success
    res.status(201).json({
      success: true,
      data: { id: Date.now(), ...detectionData },
      message: 'Detection saved successfully'
    })

  } catch (error) {
    console.error('Save detection error:', error)
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    })
  }
}

const getPestDatabase = async (req, res) => {
  try {
    const { cropType } = req.query

    // Return comprehensive pest database
    const pestDatabase = {
      rice: [
        {
          name: 'Brown Plant Hopper',
          sci: 'Nilaparvata lugens',
          symptoms: 'Yellowing of leaves, stunted growth, hopper insects visible',
          prevention: 'Use resistant varieties, maintain proper water management',
          treatment: 'Imidacloprid, Thiamethoxam'
        },
        {
          name: 'Blast Disease',
          sci: 'Magnaporthe oryzae',
          symptoms: 'Diamond-shaped lesions on leaves, neck rot',
          prevention: 'Use blast-resistant varieties, avoid excess nitrogen',
          treatment: 'Tricyclazole, Carbendazim'
        }
      ],
      wheat: [
        {
          name: 'Aphids',
          sci: 'Sitobion avenae',
          symptoms: 'Yellowing leaves, honeydew on plants, small insects',
          prevention: 'Monitor early, use natural predators',
          treatment: 'Imidacloprid, Neem oil'
        },
        {
          name: 'Rust',
          sci: 'Puccinia triticina',
          symptoms: 'Orange-brown pustules on leaves and stems',
          prevention: 'Use resistant varieties, proper spacing',
          treatment: 'Propiconazole, Tebuconazole'
        }
      ],
      tomato: [
        {
          name: 'Fruit Borer',
          sci: 'Helicoverpa armigera',
          symptoms: 'Larvae in fruits, entry holes, frass',
          prevention: 'Use pheromone traps, field sanitation',
          treatment: 'Emamectin benzoate, Spinosad'
        }
      ]
    }

    const pests = cropType ? pestDatabase[cropType] || [] : Object.values(pestDatabase).flat()

    res.status(200).json({
      success: true,
      data: pests,
      message: 'Pest database retrieved successfully'
    })

  } catch (error) {
    console.error('Get pest database error:', error)
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    })
  }
}

export {
  detectPest,
  getDetectionHistory,
  saveDetection,
  getPestDatabase
}
