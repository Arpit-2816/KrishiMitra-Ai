import express from 'express'
import { predictCropYield, getPredictionHistory, savePrediction } from '../controllers/cropPredictionController.js'

const router = express.Router()

// POST /api/crop-prediction/predict
router.post('/predict', predictCropYield)

// GET /api/crop-prediction/history/:farmerId
router.get('/history/:farmerId', getPredictionHistory)

// POST /api/crop-prediction/save
router.post('/save', savePrediction)

export default router
