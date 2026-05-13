import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/mongodb.js';
import connectcloudinary from './config/cloudinary.js';
import apiRoutes from './routes/index.js';

// App config
const app = express();
const port = process.env.PORT || 4000;

// Connect to databases
connectDB();
connectcloudinary();

console.log('[Server] OPENAI_API_KEY loaded:', !!process.env.OPENAI_API_KEY);
console.log('[Server] GEMINI_API_KEY loaded:', !!process.env.GEMINI_API_KEY);
console.log('[Server] FRONTEND_URL:', process.env.FRONTEND_URL);

// Middlewares
app.use(express.json({ limit: '8mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true
}));

// API Endpoints
app.use('/api', apiRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'KrishiMitra AI API is running',
    version: '1.0.0',
    endpoints: '/api',
    health: '/api/health'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    availableEndpoints: '/api'
  });
});

// Error handler (enhanced with more logging)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method
  });
  res.status(500).json({ 
    success: false, 
    message: err.message || 'Server error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Start server
app.listen(port, () => {
  console.log(`🚀 KrishiMitra AI Server started on PORT: ${port}`);
  console.log(`📖 API Documentation: http://localhost:${port}/api/info`);
  console.log(`🏥 Health Check: http://localhost:${port}/api/health`);
});