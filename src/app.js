const express = require('express');
const cors = require('cors');

const githubRoutes = require('./routes/githubRoutes');
const { notFoundHandler, errorHandler } = require('./utils/errorHandler');

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.includes('*') ? '*' : allowedOrigins,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to GitHub Profile Analyzer API',
    endpoints: {
      health: 'GET /api/health',
      analyzeProfile: 'POST /api/github/analyze/:username',
      getProfiles: 'GET /api/github/profiles',
      getProfile: 'GET /api/github/profiles/:username',
      deleteProfile: 'DELETE /api/github/profiles/:username',
    },
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'GitHub Profile Analyzer API is healthy',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/github', githubRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
