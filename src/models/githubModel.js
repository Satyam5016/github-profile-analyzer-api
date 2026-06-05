const { pool } = require('../config/db');
const { AppError } = require('../utils/errorHandler');

const PROFILE_COLUMNS = `
  id,
  username,
  name,
  avatar_url,
  profile_url,
  bio,
  location,
  public_repos,
  followers,
  following,
  total_stars,
  total_forks,
  top_languages,
  most_starred_repo,
  github_created_at,
  github_updated_at,
  analyzed_at
`;

const parseProfile = (profile) => {
  if (!profile) {
    return null;
  }

  return {
    ...profile,
    top_languages:
      typeof profile.top_languages === 'string'
        ? JSON.parse(profile.top_languages || '[]')
        : profile.top_languages,
    most_starred_repo:
      typeof profile.most_starred_repo === 'string'
        ? JSON.parse(profile.most_starred_repo || 'null')
        : profile.most_starred_repo,
  };
};

const withDatabaseErrors = async (operation) => {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error.code === 'ER_DUP_ENTRY') {
      throw new AppError('GitHub username already exists', 409, 'DUPLICATE_USERNAME');
    }

    throw new AppError('Database operation failed', 503, 'DATABASE_ERROR', {
      databaseCode: error.code,
    });
  }
};

const upsertProfile = async (profile) => {
  return withDatabaseErrors(async () => {
    const query = `
      INSERT INTO github_profiles (
        username,
        name,
        avatar_url,
        profile_url,
        bio,
        location,
        public_repos,
        followers,
        following,
        total_stars,
        total_forks,
        top_languages,
        most_starred_repo,
        github_created_at,
        github_updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        avatar_url = VALUES(avatar_url),
        profile_url = VALUES(profile_url),
        bio = VALUES(bio),
        location = VALUES(location),
        public_repos = VALUES(public_repos),
        followers = VALUES(followers),
        following = VALUES(following),
        total_stars = VALUES(total_stars),
        total_forks = VALUES(total_forks),
        top_languages = VALUES(top_languages),
        most_starred_repo = VALUES(most_starred_repo),
        github_created_at = VALUES(github_created_at),
        github_updated_at = VALUES(github_updated_at),
        analyzed_at = CURRENT_TIMESTAMP
    `;

    await pool.execute(query, [
      profile.username,
      profile.name,
      profile.avatar_url,
      profile.profile_url,
      profile.bio,
      profile.location,
      profile.public_repos,
      profile.followers,
      profile.following,
      profile.total_stars,
      profile.total_forks,
      JSON.stringify(profile.top_languages),
      JSON.stringify(profile.most_starred_repo),
      profile.github_created_at,
      profile.github_updated_at,
    ]);

    return findProfileByUsername(profile.username);
  });
};

const findAllProfiles = async () => {
  return withDatabaseErrors(async () => {
    const [rows] = await pool.execute(`
      SELECT ${PROFILE_COLUMNS}
      FROM github_profiles
      ORDER BY analyzed_at DESC
    `);

    return rows.map(parseProfile);
  });
};

const findProfileByUsername = async (username) => {
  return withDatabaseErrors(async () => {
    const [rows] = await pool.execute(
      `
        SELECT ${PROFILE_COLUMNS}
        FROM github_profiles
        WHERE username = ?
        LIMIT 1
      `,
      [username]
    );

    return parseProfile(rows[0]);
  });
};

const deleteProfileByUsername = async (username) => {
  return withDatabaseErrors(async () => {
    const [result] = await pool.execute('DELETE FROM github_profiles WHERE username = ?', [username]);
    return result.affectedRows > 0;
  });
};

module.exports = {
  upsertProfile,
  findAllProfiles,
  findProfileByUsername,
  deleteProfileByUsername,
};
