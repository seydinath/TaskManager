const express = require('express');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const passport = require('passport');
require('express-async-errors'); // Catch async errors globally

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Trust proxy
app.set('trust proxy', 1);

// Security Middleware - Helmet to set various HTTP headers
app.use(helmet());

// Body parser middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: true }));

// Cookie parser
app.use(cookieParser());

// Data sanitization against NoSQL injection - mongoSanitize removes $ and . from inputs
app.use(mongoSanitize());

// Data sanitization against XSS - xss-clean sanitizes user-supplied data
app.use(xss());

// Passport middleware for OAuth
app.use(passport.initialize());
require('./config/passport');

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running'
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Centralized error handling middleware (must be last)
app.use(errorHandler);

module.exports = app;
