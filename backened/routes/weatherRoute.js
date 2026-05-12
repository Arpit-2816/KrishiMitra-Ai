import express from 'express'
import { getWeatherForecast, getHistoricalWeather } from '../controllers/weatherController.js'

const router = express.Router()

// GET /api/weather/forecast
router.get('/forecast', getWeatherForecast)

// GET /api/weather/historical
router.get('/historical', getHistoricalWeather)

export default router
