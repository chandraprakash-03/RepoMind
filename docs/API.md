# RepoMind API Documentation

## Base URL
```
http://localhost:5000/api
```

---

## 📋 Table of Contents

1. [Health Check](#health-check)
2. [Repository Operations](#repository-operations)
3. [File Analysis](#file-analysis)
4. [Documentation Generation](#documentation-generation)
5. [Test Generation](#test-generation)
6. [Risk Detection](#risk-detection)
7. [Error Responses](#error-responses)

---

## Health Check

### GET `/health`

Check if the API is running.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-05-15T15:00:00.000Z",
  "version": "1.0.0"
}
```

---

## Repository Operations

### POST `/repository/analyze`

Clone and analyze a GitHub repository.

**Request Body:**
```json
{
  "url": "https://github.com/username/repo-name",
  "branch": "main"  // optional, defaults to default branch
}
```

**Response:**
```json
{
  "id": "repo_abc123",
  "url": "https://github.com/username/repo-name",
  "name": "repo-name",
  "owner": "username",
  "description": "Repository description",
  "language": "JavaScript",
  "frameworks": ["React", "Express", "TailwindCSS"],
  "languages": {
    "JavaScript": 65.5,
    "TypeScript": 30.2,
    "CSS": 4.3
  },
  "structure": {
    "totalFiles": 156,
    "totalDirectories": 23,
    "fileTree": [/* file tree structure */]
  },
  "summary": "AI-generated repository summary...",
  "analyzedAt": "2026-05-15T15:00:00.000Z"
}
```

**Status Codes:**
- `200 OK` - Analysis successful
- `400 Bad Request` - Invalid URL or parameters
- `404 Not Found` - Repository not found
- `500 Internal Server Error` - Analysis failed

---

### GET `/repository/:id/structure`

Get the file tree structure of an analyzed repository.

**Parameters:**
- `id` (path) - Repository ID from analysis

**Response:**
```json
{
  "id": "repo_abc123",
  "structure": [
    {
      "name": "src",
      "path": "src",
      "type": "directory",
      "children": [
        {
          "name": "index.js",
          "path": "src/index.js",
          "type": "file",
          "extension": "js",
          "size": 1024
        }
      ]
    }
  ]
}
```

---

### GET `/repository/:id/summary`

Get high-level summary of the repository.

**Parameters:**
- `id` (path) - Repository ID

**Response:**
```json
{
  "id": "repo_abc123",
  "summary": {
    "overview": "This is a full-stack web application...",
    "architecture": "The project follows a client-server architecture...",
    "keyFeatures": [
      "User authentication",
      "Real-time updates",
      "RESTful API"
    ],
    "techStack": {
      "frontend": ["React", "TailwindCSS"],
      "backend": ["Node.js", "Express"],
      "database": ["MongoDB"]
    },
    "setupComplexity": "medium",
    "codeQuality": "good"
  }
}
```

---

### GET `/repository/:id/file`

Get content of a specific file.

**Parameters:**
- `id` (path) - Repository ID
- `filePath` (query) - Relative path to file

**Example:**
```
GET /repository/repo_abc123/file?filePath=src/index.js
```

**Response:**
```json
{
  "path": "src/index.js",
  "content": "const express = require('express');\n...",
  "language": "javascript",
  "size": 1024,
  "lines": 45
}
```

---

## File Analysis

### POST `/analysis/explain`

Get AI-generated explanation of a file.

**Request Body:**
```json
{
  "repositoryId": "repo_abc123",
  "filePath": "src/index.js",
  "includeImprovements": true  // optional
}
```

**Response:**
```json
{
  "filePath": "src/index.js",
  "explanation": {
    "purpose": "This file serves as the main entry point for the Express server...",
    "logic": "The file initializes an Express application, sets up middleware...",
    "keyComponents": [
      {
        "type": "function",
        "name": "startServer",
        "description": "Initializes and starts the Express server",
        "parameters": ["port"],
        "returns": "Promise<void>"
      }
    ],
    "dependencies": [
      {
        "name": "express",
        "type": "external",
        "usage": "Web framework for handling HTTP requests"
      }
    ],
    "improvements": [
      "Add error handling middleware",
      "Implement request logging",
      "Add input validation"
    ]
  },
  "complexity": {
    "cyclomaticComplexity": 5,
    "linesOfCode": 45,
    "rating": "low"
  }
}
```

---

### POST `/analysis/improve`

Get improvement suggestions for a file or code snippet.

**Request Body:**
```json
{
  "repositoryId": "repo_abc123",
  "filePath": "src/index.js",
  "code": "// optional, if not provided, reads from file"
}
```

**Response:**
```json
{
  "improvements": [
    {
      "type": "performance",
      "severity": "medium",
      "description": "Use async/await instead of callbacks",
      "location": {
        "line": 15,
        "column": 5
      },
      "suggestion": "async function fetchData() { const result = await api.get(); }",
      "impact": "Improves code readability and error handling"
    }
  ],
  "refactoringOpportunities": [
    {
      "type": "extract_function",
      "description": "Extract repeated validation logic into a separate function",
      "lines": [20, 25, 30]
    }
  ]
}
```

---

## Documentation Generation

### POST `/documentation/readme`

Generate README.md for the repository.

**Request Body:**
```json
{
  "repositoryId": "repo_abc123",
  "includeSetup": true,
  "includeUsage": true,
  "includeContributing": true
}
```

**Response:**
```json
{
  "content": "# Project Name\n\n## Description\n...",
  "sections": [
    "description",
    "features",
    "installation",
    "usage",
    "contributing",
    "license"
  ],
  "format": "markdown"
}
```

---

### POST `/documentation/api`

Generate API documentation.

**Request Body:**
```json
{
  "repositoryId": "repo_abc123",
  "format": "markdown"  // or "openapi"
}
```

**Response:**
```json
{
  "content": "# API Documentation\n\n## Endpoints\n...",
  "endpoints": [
    {
      "method": "GET",
      "path": "/api/users",
      "description": "Get all users",
      "parameters": [],
      "responses": {
        "200": "Success"
      }
    }
  ],
  "format": "markdown"
}
```

---

### POST `/documentation/setup`

Generate setup and installation guide.

**Request Body:**
```json
{
  "repositoryId": "repo_abc123"
}
```

**Response:**
```json
{
  "content": "# Setup Guide\n\n## Prerequisites\n...",
  "prerequisites": [
    "Node.js 18+",
    "npm or yarn",
    "MongoDB"
  ],
  "steps": [
    {
      "step": 1,
      "title": "Clone the repository",
      "command": "git clone https://github.com/username/repo.git"
    }
  ],
  "environmentVariables": [
    {
      "name": "DATABASE_URL",
      "description": "MongoDB connection string",
      "required": true,
      "example": "mongodb://localhost:27017/mydb"
    }
  ]
}
```

---

### POST `/documentation/contributing`

Generate contribution guidelines.

**Request Body:**
```json
{
  "repositoryId": "repo_abc123"
}
```

**Response:**
```json
{
  "content": "# Contributing Guide\n\n## Getting Started\n...",
  "guidelines": {
    "codeStyle": "Follow ESLint configuration",
    "commitMessages": "Use conventional commits",
    "pullRequests": "Create feature branches",
    "testing": "Write tests for new features"
  }
}
```

---

## Test Generation

### POST `/tests/generate`

Generate unit tests for a file or function.

**Request Body:**
```json
{
  "repositoryId": "repo_abc123",
  "filePath": "src/utils/validation.js",
  "functionName": "validateEmail",  // optional, if not provided, generates for entire file
  "framework": "jest"  // or "mocha", "vitest"
}
```

**Response:**
```json
{
  "tests": "describe('validateEmail', () => {\n  test('should validate correct email', () => {\n    expect(validateEmail('test@example.com')).toBe(true);\n  });\n});",
  "framework": "jest",
  "testCases": [
    {
      "name": "should validate correct email",
      "type": "positive",
      "input": "test@example.com",
      "expected": true
    },
    {
      "name": "should reject invalid email",
      "type": "negative",
      "input": "invalid-email",
      "expected": false
    }
  ],
  "coverage": {
    "functions": ["validateEmail"],
    "edgeCases": ["empty string", "null", "special characters"]
  }
}
```

---

### POST `/tests/batch`

Generate tests for multiple files.

**Request Body:**
```json
{
  "repositoryId": "repo_abc123",
  "files": [
    "src/utils/validation.js",
    "src/utils/formatting.js"
  ],
  "framework": "jest"
}
```

**Response:**
```json
{
  "results": [
    {
      "filePath": "src/utils/validation.js",
      "tests": "...",
      "testCount": 5
    }
  ],
  "totalTests": 10
}
```

---

## Risk Detection

### POST `/risks/analyze`

Analyze code for potential risks and issues.

**Request Body:**
```json
{
  "repositoryId": "repo_abc123",
  "scope": "full"  // or "file" with filePath
}
```

**Response:**
```json
{
  "risks": [
    {
      "id": "risk_001",
      "type": "security",
      "category": "hardcoded_secret",
      "severity": "critical",
      "file": "src/config.js",
      "line": 15,
      "column": 10,
      "description": "Hardcoded API key detected",
      "codeSnippet": "const API_KEY = 'sk-1234567890abcdef';",
      "suggestion": "Move API key to environment variables",
      "impact": "Exposed credentials can lead to unauthorized access"
    },
    {
      "id": "risk_002",
      "type": "code_quality",
      "category": "duplication",
      "severity": "medium",
      "files": ["src/utils/a.js", "src/utils/b.js"],
      "description": "Duplicated code detected across 2 files",
      "linesAffected": 25,
      "suggestion": "Extract common logic into a shared utility function"
    },
    {
      "id": "risk_003",
      "type": "performance",
      "category": "complexity",
      "severity": "high",
      "file": "src/services/processor.js",
      "line": 45,
      "description": "Function has high cyclomatic complexity (15)",
      "suggestion": "Break down into smaller functions",
      "cyclomaticComplexity": 15
    }
  ],
  "summary": {
    "total": 15,
    "critical": 1,
    "high": 3,
    "medium": 7,
    "low": 4
  },
  "categories": {
    "security": 2,
    "code_quality": 8,
    "performance": 3,
    "maintainability": 2
  }
}
```

---

### GET `/risks/:id/report`

Get detailed risk report.

**Parameters:**
- `id` (path) - Repository ID

**Response:**
```json
{
  "repositoryId": "repo_abc123",
  "generatedAt": "2026-05-15T15:00:00.000Z",
  "risks": [/* detailed risk array */],
  "recommendations": [
    "Implement environment variable management",
    "Add input validation middleware",
    "Refactor complex functions"
  ],
  "score": {
    "overall": 72,
    "security": 65,
    "quality": 78,
    "performance": 80,
    "maintainability": 70
  }
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Bad Request",
  "message": "Invalid repository URL",
  "details": {
    "field": "url",
    "issue": "Must be a valid GitHub URL"
  }
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "message": "Invalid or missing API key"
}
```

### 404 Not Found
```json
{
  "error": "Not Found",
  "message": "Repository not found",
  "repositoryId": "repo_abc123"
}
```

### 429 Too Many Requests
```json
{
  "error": "Too Many Requests",
  "message": "Rate limit exceeded",
  "retryAfter": 60
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred",
  "requestId": "req_xyz789"
}
```

---

## Rate Limiting

- **Repository Analysis**: 10 requests per hour
- **File Analysis**: 100 requests per hour
- **Documentation Generation**: 50 requests per hour
- **Test Generation**: 50 requests per hour
- **Risk Detection**: 20 requests per hour

---

## Authentication

Currently, the API uses IBM Bob API key stored in environment variables. No user authentication is required for the hackathon demo.

For production:
- Implement JWT-based authentication
- Add user-specific rate limiting
- Support API key generation for users

---

## Webhooks (Future)

Future versions will support webhooks for:
- Repository analysis completion
- Risk detection alerts
- Documentation updates

---

## SDK Examples

### JavaScript/TypeScript

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Analyze repository
const analyzeRepo = async (url: string) => {
  const response = await api.post('/repository/analyze', { url });
  return response.data;
};

// Explain file
const explainFile = async (repoId: string, filePath: string) => {
  const response = await api.post('/analysis/explain', {
    repositoryId: repoId,
    filePath,
  });
  return response.data;
};
```

### cURL

```bash
# Analyze repository
curl -X POST http://localhost:5000/api/repository/analyze \
  -H "Content-Type: application/json" \
  -d '{"url": "https://github.com/username/repo"}'

# Explain file
curl -X POST http://localhost:5000/api/analysis/explain \
  -H "Content-Type: application/json" \
  -d '{
    "repositoryId": "repo_abc123",
    "filePath": "src/index.js"
  }'
```

---

## Testing Endpoints

Use the provided Postman collection or test with:

```bash
# Health check
curl http://localhost:5000/api/health

# Test with sample repository
curl -X POST http://localhost:5000/api/repository/analyze \
  -H "Content-Type: application/json" \
  -d '{"url": "https://github.com/vercel/next.js"}'
```
