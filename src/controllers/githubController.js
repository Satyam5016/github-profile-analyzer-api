const githubModel = require('../models/githubModel');
const githubService = require('../services/githubService');
const { AppError } = require('../utils/errorHandler');

const validateUsername = (username) => {
  const trimmedUsername = (username || '').trim();

  if (!trimmedUsername) {
    throw new AppError('GitHub username is required', 400, 'USERNAME_REQUIRED');
  }

  if (!/^[a-zA-Z0-9]([a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(trimmedUsername)) {
    throw new AppError('Invalid GitHub username format', 400, 'INVALID_USERNAME');
  }

  return trimmedUsername;
};

const analyzeProfile = async (req, res) => {
  const username = validateUsername(req.params.username);
  const analysis = await githubService.analyzeGitHubProfile(username);
  const savedProfile = await githubModel.upsertProfile(analysis);

  res.status(200).json({
    success: true,
    message: 'GitHub profile analyzed successfully',
    data: savedProfile,
  });
};

const getProfiles = async (req, res) => {
  const profiles = await githubModel.findAllProfiles();

  res.status(200).json({
    success: true,
    count: profiles.length,
    data: profiles,
  });
};

const getProfileByUsername = async (req, res) => {
  const username = validateUsername(req.params.username);
  const profile = await githubModel.findProfileByUsername(username);

  if (!profile) {
    throw new AppError(`Analyzed profile "${username}" was not found`, 404, 'PROFILE_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    data: profile,
  });
};

const deleteProfile = async (req, res) => {
  const username = validateUsername(req.params.username);
  const deleted = await githubModel.deleteProfileByUsername(username);

  if (!deleted) {
    throw new AppError(`Analyzed profile "${username}" was not found`, 404, 'PROFILE_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Analyzed profile deleted successfully',
  });
};

module.exports = {
  analyzeProfile,
  getProfiles,
  getProfileByUsername,
  deleteProfile,
};
