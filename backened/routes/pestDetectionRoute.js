import express from 'express'
import { optionalAuth } from '../middlewares/auth.js'
import uploadToCloudinary from '../middleware/uploadToCloudinary.js'
import { detectPest, getDetectionHistory, saveDetection, getPestDatabase } from '../controllers/pestDetectionController.js'

const router = express.Router()

// POST /api/pest-detection/detect
router.post('/detect', optionalAuth, uploadToCloudinary('image'), detectPest)

// GET /api/pest-detection/history/:userId
router.get('/history/:userId', optionalAuth, getDetectionHistory)

// POST /api/pest-detection/save
router.post('/save', optionalAuth, saveDetection)

// GET /api/pest-detection/database
router.get('/database', getPestDatabase)

export default router
