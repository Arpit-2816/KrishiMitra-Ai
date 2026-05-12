import express from 'express'
import { getMarketPrices, getPriceTrends, getMarketComparison } from '../controllers/marketPriceController.js'

const router = express.Router()

// GET /api/market/prices
router.get('/prices', getMarketPrices)

// GET /api/market/trends
router.get('/trends', getPriceTrends)

// POST /api/market/comparison
router.post('/comparison', getMarketComparison)

export default router
