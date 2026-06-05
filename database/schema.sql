CREATE DATABASE IF NOT EXISTS github_profile_analyzer;

USE github_profile_analyzer;

CREATE TABLE IF NOT EXISTS github_profiles (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(39) NOT NULL,
  name VARCHAR(255) NULL,
  avatar_url VARCHAR(500) NULL,
  profile_url VARCHAR(500) NOT NULL,
  bio TEXT NULL,
  location VARCHAR(255) NULL,
  public_repos INT UNSIGNED NOT NULL DEFAULT 0,
  followers INT UNSIGNED NOT NULL DEFAULT 0,
  following INT UNSIGNED NOT NULL DEFAULT 0,
  total_stars INT UNSIGNED NOT NULL DEFAULT 0,
  total_forks INT UNSIGNED NOT NULL DEFAULT 0,
  top_languages JSON NULL,
  most_starred_repo JSON NULL,
  github_created_at DATETIME NOT NULL,
  github_updated_at DATETIME NOT NULL,
  analyzed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_github_profiles_username (username),
  INDEX idx_github_profiles_analyzed_at (analyzed_at),
  INDEX idx_github_profiles_total_stars (total_stars)
);
