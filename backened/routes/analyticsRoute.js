import express from 'express'
import { getDashboardAnalytics } from '../controllers/analyticsController.js'

const router = express.Router()

// GET /api/analytics/dashboard/:userId
router.get('/dashboard/:userId', getDashboardAnalytics)

export default router
