import express from 'express'
import { detectPest, getDetectionHistory, saveDetection, getPestDatabase } from '../controllers/pestDetectionController.js'

const router = express.Router()

// POST /api/pest-detection/detect
router.post('/detect', detectPest)

// GET /api/pest-detection/history/:userId
router.get('/history/:userId', getDetectionHistory)

// POST /api/pest-detection/save
router.post('/save', saveDetection)

// GET /api/pest-detection/database
router.get('/database', getPestDatabase)

export default router
