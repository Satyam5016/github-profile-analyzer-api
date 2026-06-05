const express = require('express');

const githubController = require('../controllers/githubController');
const { asyncHandler } = require('../utils/errorHandler');

const router = express.Router();

router.post('/analyze/:username', asyncHandler(githubController.analyzeProfile));
router.get('/profiles', asyncHandler(githubController.getProfiles));
router.get('/profiles/:username', asyncHandler(githubController.getProfileByUsername));
router.delete('/profiles/:username', asyncHandler(githubController.deleteProfile));

module.exports = router;
