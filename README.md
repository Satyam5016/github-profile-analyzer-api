# GitHub Profile Analyzer API

A production-ready Node.js backend assignment that analyzes public GitHub profiles, stores useful insights in MySQL, and exposes clean REST APIs for saved analyses.

## Tech Stack

- Node.js
- Express.js
- MySQL
- GitHub Public API
- Axios
- mysql2
- dotenv
- cors
- nodemon

## Features

- Analyze any public GitHub username.
- Fetch profile and public repository data from the GitHub Public API.
- Calculate total stars, total forks, top languages, and most starred repository.
- Store analyzed profiles in MySQL.
- Update existing rows when a username is analyzed again.
- Fetch all stored analyzed profiles.
- Fetch one stored analyzed profile by username.
- Delete stored analyzed profiles.
- Centralized async error handling.
- Parameterized MySQL queries.
- Optional GitHub token support for higher API rate limits.

## Project Structure

```text
github-profile-analyzer-api/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── githubController.js
│   ├── routes/
│   │   └── githubRoutes.js
│   ├── services/
│   │   └── githubService.js
│   ├── models/
│   │   └── githubModel.js
│   ├── utils/
│   │   └── errorHandler.js
│   └── app.js
├── database/
│   └── schema.sql
├── postman/
│   └── github-profile-analyzer.postman_collection.json
├── .env.example
├── package.json
├── README.md
└── server.js
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Check API health |
| POST | `/api/github/analyze/:username` | Analyze and save a GitHub profile |
| GET | `/api/github/profiles` | Fetch all analyzed profiles |
| GET | `/api/github/profiles/:username` | Fetch one analyzed profile |
| DELETE | `/api/github/profiles/:username` | Delete one analyzed profile |

## Database Schema

The API stores profiles in a MySQL table named `github_profiles`.

Run the schema file:

```bash
mysql -u root -p < database/schema.sql
```

Or create the database first and import the table:

```bash
mysql -u root -p github_profile_analyzer < database/schema.sql
```

## Local Setup

1. Clone or open the project:

```bash
cd github-profile-analyzer-api
```

2. Install dependencies:

```bash
npm install
```

3. Create your environment file:

```bash
cp .env.example .env
```

4. Update `.env` with your MySQL credentials:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=github_profile_analyzer
GITHUB_TOKEN=
```

5. Create the database and table:

```bash
mysql -u root -p < database/schema.sql
```

6. Start the development server:

```bash
npm run dev
```

The API will run at:

```text
http://localhost:5000
```

## Example Requests

Analyze a user:

```bash
curl -X POST http://localhost:5000/api/github/analyze/octocat
```

Fetch all analyzed profiles:

```bash
curl http://localhost:5000/api/github/profiles
```

Fetch one analyzed profile:

```bash
curl http://localhost:5000/api/github/profiles/octocat
```

Delete one analyzed profile:

```bash
curl -X DELETE http://localhost:5000/api/github/profiles/octocat
```

## Response Format

Successful responses:

```json
{
  "success": true,
  "message": "GitHub profile analyzed successfully",
  "data": {
    "username": "octocat",
    "name": "The Octocat",
    "total_stars": 123,
    "top_languages": [
      {
        "language": "JavaScript",
        "repoCount": 4
      }
    ]
  }
}
```

Error responses:

```json
{
  "success": false,
  "message": "GitHub user \"unknown-user\" was not found",
  "code": "GITHUB_USER_NOT_FOUND"
}
```

## Error Handling

The API handles:

- Invalid usernames
- GitHub user not found
- GitHub API rate limit
- GitHub API availability issues
- Database connection and query errors
- Duplicate username conflicts at the database layer
- Missing routes

When a profile already exists, the API updates the existing row using `ON DUPLICATE KEY UPDATE`.

## GitHub Token

`GITHUB_TOKEN` is optional. Without a token, GitHub applies a lower unauthenticated API rate limit. For better reliability, create a GitHub personal access token and add it to `.env`:

```env
GITHUB_TOKEN=your_token_here
```

No special scopes are required for public profile and public repository reads.

## Postman

Import this file into Postman:

```text
postman/github-profile-analyzer.postman_collection.json
```

The collection uses two variables:

- `base_url`: defaults to `http://localhost:5000`
- `username`: defaults to `octocat`

## Deployment on Render

1. Push this project to GitHub.
2. Create a MySQL database using a managed provider such as Railway, PlanetScale, Aiven, or another MySQL host.
3. In Render, create a new Web Service from your repository.
4. Set the build command:

```bash
npm install
```

5. Set the start command:

```bash
npm start
```

6. Add environment variables in Render:

```env
NODE_ENV=production
PORT=10000
DB_HOST=your_mysql_host
DB_PORT=3306
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=github_profile_analyzer
GITHUB_TOKEN=your_optional_token
CORS_ORIGIN=*
```

7. Import `database/schema.sql` into your production MySQL database.
8. Deploy and test `/api/health`.

Render injects its own `PORT` value, so the app reads `process.env.PORT` automatically.

## Deployment on Railway

1. Push this project to GitHub.
2. Create a new Railway project.
3. Add a MySQL service.
4. Add this repository as a Railway service.
5. Configure these environment variables from Railway's MySQL connection values:

```env
NODE_ENV=production
PORT=5000
DB_HOST=your_railway_mysql_host
DB_PORT=your_railway_mysql_port
DB_USER=your_railway_mysql_user
DB_PASSWORD=your_railway_mysql_password
DB_NAME=railway
GITHUB_TOKEN=your_optional_token
CORS_ORIGIN=*
```

6. Import `database/schema.sql` into the Railway MySQL database.
7. Railway usually detects Node.js automatically. If needed, set the start command:

```bash
npm start
```

8. Test the deployed `/api/health` endpoint.

## Production Notes

- Keep `.env` out of version control.
- Use a GitHub token in production to reduce rate limit failures.
- Restrict `CORS_ORIGIN` to your frontend domain when deploying a real product.
- Use a managed MySQL service with backups for production.
- Add request logging and authentication if exposing this API beyond an assignment/demo.
