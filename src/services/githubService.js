const axios = require('axios');

const { AppError } = require('../utils/errorHandler');

const githubClient = axios.create({
  baseURL: 'https://api.github.com',
  timeout: 15000,
  headers: {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
  },
});

const handleGitHubError = (error, username) => {
  if (!error.response) {
    throw new AppError('Unable to reach GitHub API', 502, 'GITHUB_API_UNAVAILABLE');
  }

  const { status, headers, data } = error.response;

  if (status === 404) {
    throw new AppError(`GitHub user "${username}" was not found`, 404, 'GITHUB_USER_NOT_FOUND');
  }

  const remaining = Number(headers['x-ratelimit-remaining']);
  if (status === 403 && remaining === 0) {
    throw new AppError(
      'GitHub API rate limit exceeded. Configure GITHUB_TOKEN or retry after the reset time.',
      429,
      'GITHUB_RATE_LIMIT_EXCEEDED',
      {
        resetAt: headers['x-ratelimit-reset']
          ? new Date(Number(headers['x-ratelimit-reset']) * 1000).toISOString()
          : null,
      }
    );
  }

  throw new AppError(
    data?.message || 'GitHub API request failed',
    status >= 500 ? 502 : status,
    'GITHUB_API_ERROR'
  );
};

const fetchAllRepositories = async (username) => {
  const repositories = [];
  let page = 1;
  const perPage = 100;

  while (true) {
    const response = await githubClient.get(`/users/${encodeURIComponent(username)}/repos`, {
      params: {
        per_page: perPage,
        page,
        sort: 'updated',
        direction: 'desc',
      },
    });

    repositories.push(...response.data);

    if (response.data.length < perPage) {
      break;
    }

    page += 1;
  }

  return repositories;
};

const calculateTopLanguages = (repositories) => {
  const counts = repositories.reduce((acc, repo) => {
    if (repo.language) {
      acc[repo.language] = (acc[repo.language] || 0) + 1;
    }
    return acc;
  }, {});

  return Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([language, repoCount]) => ({ language, repoCount }));
};

const findMostStarredRepository = (repositories) => {
  if (!repositories.length) {
    return null;
  }

  const topRepo = repositories.reduce((best, repo) => {
    return repo.stargazers_count > best.stargazers_count ? repo : best;
  }, repositories[0]);

  return {
    name: topRepo.name,
    fullName: topRepo.full_name,
    url: topRepo.html_url,
    stars: topRepo.stargazers_count,
    forks: topRepo.forks_count,
    language: topRepo.language,
  };
};

const toMySqlDateTime = (isoDate) => {
  if (!isoDate) {
    return null;
  }

  return new Date(isoDate).toISOString().slice(0, 19).replace('T', ' ');
};

const analyzeGitHubProfile = async (username) => {
  try {
    const trimmedUsername = username.trim();

    const [profileResponse, repositories] = await Promise.all([
      githubClient.get(`/users/${encodeURIComponent(trimmedUsername)}`),
      fetchAllRepositories(trimmedUsername),
    ]);

    const profile = profileResponse.data;
    const totalStars = repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    const totalForks = repositories.reduce((sum, repo) => sum + repo.forks_count, 0);

    return {
      username: profile.login,
      name: profile.name,
      avatar_url: profile.avatar_url,
      profile_url: profile.html_url,
      bio: profile.bio,
      location: profile.location,
      public_repos: profile.public_repos,
      followers: profile.followers,
      following: profile.following,
      total_stars: totalStars,
      total_forks: totalForks,
      top_languages: calculateTopLanguages(repositories),
      most_starred_repo: findMostStarredRepository(repositories),
      github_created_at: toMySqlDateTime(profile.created_at),
      github_updated_at: toMySqlDateTime(profile.updated_at),
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    handleGitHubError(error, username);
  }
};

module.exports = {
  analyzeGitHubProfile,
};
