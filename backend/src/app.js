// ==========================================
// MediTrack API - Main Application
// ==========================================

// Load environment variables FIRST
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');

const {
  errorHandler,
  notFound
} = require('./middleware/errorHandler');

// ==========================================
// Import Routes
// ==========================================

const authRoutes = require('./routes/authRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const prescriptionRoutes = require('./routes/prescriptionRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const patientRoutes = require('./routes/patientRoutes');

// ==========================================
// Connect to Database
// ==========================================

connectDB();

// ==========================================
// Create Express Application
// ==========================================

const app = express();

// ==========================================
// CORS CONFIGURATION
// ==========================================

// Local development URLs
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',

  // Production frontend URL
  process.env.CORS_ORIGIN
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {

      // Allow requests without an origin.
      // This includes Postman and server-to-server requests.
      if (!origin) {
        return callback(null, true);
      }

      // Allow configured origins
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // Reject unknown origins
      return callback(
        new Error(`Not allowed by CORS: ${origin}`)
      );
    },

    credentials: true,

    methods: [
      'GET',
      'POST',
      'PUT',
      'PATCH',
      'DELETE',
      'OPTIONS'
    ],

    allowedHeaders: [
      'Content-Type',
      'Authorization'
    ]
  })
);

// ==========================================
// Security Middleware
// ==========================================

app.use(helmet());

// ==========================================
// Rate Limiting
// ==========================================

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false
});

app.use(limiter);

// ==========================================
// Body Parser Middleware
// ==========================================

app.use(
  express.json({
    limit: '10mb'
  })
);

app.use(
  express.urlencoded({
    extended: false
  })
);

// ==========================================
// Logging Middleware
// ==========================================

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ==========================================
// Health Check
// ==========================================

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MediTrack API is running',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// API ROUTES
// ==========================================

// Authentication
app.use(
  '/api/auth',
  authRoutes
);

// Appointments
app.use(
  '/api/appointments',
  appointmentRoutes
);

// Prescriptions
app.use(
  '/api/prescriptions',
  prescriptionRoutes
);

// Feedback
app.use(
  '/api/feedback',
  feedbackRoutes
);

// Patients
app.use(
  '/api/patients',
  patientRoutes
);

// ==========================================
// 404 HANDLER
// ==========================================

app.use(notFound);

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use(errorHandler);

// ==========================================
// Export Application
// ==========================================

module.exports = app;
