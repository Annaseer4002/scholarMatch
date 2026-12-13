const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database.js');
const routes = require('./routes/index.js');
const { errorHandler } = require('./middlewares/errorMiddleware');

// Load Environment Variables
dotenv.config();

// Initialize Express App
const app = express();

// Standard Middlewares
app.use(express.json());
app.use(cors());

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'ScholarMatch API is running',
  });
});

// Welcome Endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the ScholarMatch API",
  });
})



// API Routes
app.use(routes);

// JSON response for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect Database then start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`ScholarMatch Server running on port ${PORT}`);
  });
});