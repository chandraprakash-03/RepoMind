/**
 * Sample repository data for demo purposes
 * Use this when OpenRouter API is unavailable or for offline demos
 */

export const sampleRepository = {
  id: 'demo-express-api',
  url: 'https://github.com/demo/express-api',
  name: 'express-api',
  owner: 'demo',
  description: 'A RESTful API built with Express.js and TypeScript',
  language: 'TypeScript',
  frameworks: ['Express', 'TypeScript', 'Jest', 'MongoDB'],
  languages: {
    TypeScript: 45,
    JavaScript: 12,
    JSON: 8,
  },
  structure: [
    {
      name: 'src',
      path: 'src',
      type: 'directory' as const,
      children: [
        {
          name: 'routes',
          path: 'src/routes',
          type: 'directory' as const,
          children: [
            { name: 'users.ts', path: 'src/routes/users.ts', type: 'file' as const, extension: '.ts', size: 2048 },
            { name: 'auth.ts', path: 'src/routes/auth.ts', type: 'file' as const, extension: '.ts', size: 1536 },
          ],
        },
        {
          name: 'models',
          path: 'src/models',
          type: 'directory' as const,
          children: [
            { name: 'User.ts', path: 'src/models/User.ts', type: 'file' as const, extension: '.ts', size: 1024 },
          ],
        },
        { name: 'server.ts', path: 'src/server.ts', type: 'file' as const, extension: '.ts', size: 3072 },
      ],
    },
    {
      name: 'tests',
      path: 'tests',
      type: 'directory' as const,
      children: [
        { name: 'users.test.ts', path: 'tests/users.test.ts', type: 'file' as const, extension: '.ts', size: 2560 },
      ],
    },
    { name: 'package.json', path: 'package.json', type: 'file' as const, extension: '.json', size: 512 },
    { name: 'tsconfig.json', path: 'tsconfig.json', type: 'file' as const, extension: '.json', size: 256 },
    { name: 'README.md', path: 'README.md', type: 'file' as const, extension: '.md', size: 1024 },
  ],
  summary: `This is a well-structured Express.js API built with TypeScript. The project follows best practices with clear separation of concerns:

**Architecture**: The codebase uses a layered architecture with routes, models, and services. Express.js handles HTTP requests, while MongoDB serves as the database.

**Key Features**: User authentication with JWT, RESTful API design, comprehensive test coverage with Jest, and TypeScript for type safety.

**Code Quality**: The project demonstrates good practices including error handling, input validation, and modular code organization. The test coverage appears comprehensive with unit tests for critical functionality.`,
  stats: {
    totalFiles: 65,
    totalLines: 4523,
    languages: {
      TypeScript: 45,
      JavaScript: 12,
      JSON: 8,
    },
  },
  complexity: 'Medium',
  analyzedAt: new Date(),
};

export const sampleExplanation = {
  purpose: 'This file defines the User model for MongoDB using Mongoose. It handles user data structure, validation, and password hashing.',
  logic: `The User model includes:
1. Schema definition with required fields (email, password, name)
2. Pre-save middleware to hash passwords using bcrypt
3. Instance method to compare passwords for authentication
4. Timestamps for tracking creation and updates`,
  functions: [
    {
      name: 'hashPassword',
      description: 'Hashes the user password before saving to database',
      parameters: ['password: string'],
      returns: 'Promise<string>',
      complexity: 2,
    },
    {
      name: 'comparePassword',
      description: 'Compares provided password with stored hash',
      parameters: ['candidatePassword: string'],
      returns: 'Promise<boolean>',
      complexity: 1,
    },
  ],
  classes: [
    {
      name: 'UserSchema',
      description: 'Mongoose schema defining user data structure',
      methods: ['pre', 'methods.comparePassword'],
      properties: ['email', 'password', 'name', 'createdAt', 'updatedAt'],
    },
  ],
  dependencies: [
    { name: 'mongoose', type: 'external' as const, usage: 'Database ORM for MongoDB' },
    { name: 'bcrypt', type: 'external' as const, usage: 'Password hashing' },
  ],
  improvements: [
    'Add email validation using a library like validator.js',
    'Implement password strength requirements',
    'Add user role/permissions field for authorization',
    'Consider adding indexes on frequently queried fields',
    'Add soft delete functionality instead of hard deletes',
  ],
};

export const sampleDocumentation = {
  readme: `# Express API

A modern RESTful API built with Express.js, TypeScript, and MongoDB.

## Features

- 🔐 JWT Authentication
- 📝 User Management
- ✅ Input Validation
- 🧪 Comprehensive Testing
- 📊 MongoDB Integration

## Installation

\`\`\`bash
npm install
cp .env.example .env
npm run dev
\`\`\`

## API Endpoints

- POST /api/auth/register - Register new user
- POST /api/auth/login - Login user
- GET /api/users - Get all users
- GET /api/users/:id - Get user by ID

## Testing

\`\`\`bash
npm test
\`\`\`

## License

MIT`,
  api: `# API Documentation

## Authentication

### Register User
\`\`\`
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
\`\`\`

### Login
\`\`\`
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123"
}
\`\`\`

## Users

### Get All Users
\`\`\`
GET /api/users
Authorization: Bearer <token>
\`\`\`

### Get User by ID
\`\`\`
GET /api/users/:id
Authorization: Bearer <token>
\`\`\``,
  setup: `# Setup Guide

## Prerequisites

- Node.js v18+
- MongoDB v6+
- npm or yarn

## Installation Steps

1. Clone the repository
2. Install dependencies: \`npm install\`
3. Copy environment file: \`cp .env.example .env\`
4. Configure MongoDB connection in .env
5. Start development server: \`npm run dev\`

## Environment Variables

- \`PORT\` - Server port (default: 3000)
- \`MONGODB_URI\` - MongoDB connection string
- \`JWT_SECRET\` - Secret key for JWT tokens

## Troubleshooting

- Ensure MongoDB is running
- Check environment variables are set
- Verify Node.js version is 18+`,
  contributing: `# Contributing Guide

## How to Contribute

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests
5. Submit a pull request

## Code Style

- Use TypeScript
- Follow ESLint rules
- Write meaningful commit messages
- Add tests for new features

## Testing

Run tests before submitting:
\`\`\`bash
npm test
\`\`\``,
};

export const sampleTests = {
  filePath: 'src/routes/users.ts',
  framework: 'jest',
  tests: [
    {
      name: 'should return all users',
      type: 'positive' as const,
      input: { method: 'GET', path: '/api/users' },
      expected: { status: 200, body: 'array of users' },
    },
    {
      name: 'should return 401 without authentication',
      type: 'negative' as const,
      input: { method: 'GET', path: '/api/users', noAuth: true },
      expected: { status: 401, error: 'Unauthorized' },
    },
    {
      name: 'should handle empty database',
      type: 'edge' as const,
      input: { method: 'GET', path: '/api/users', emptyDB: true },
      expected: { status: 200, body: [] },
    },
  ],
  code: `import request from 'supertest';
import app from '../src/server';
import { User } from '../src/models/User';

describe('User Routes', () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  test('should return all users', async () => {
    const response = await request(app)
      .get('/api/users')
      .set('Authorization', 'Bearer valid-token');
    
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test('should return 401 without authentication', async () => {
    const response = await request(app)
      .get('/api/users');
    
    expect(response.status).toBe(401);
  });

  test('should handle empty database', async () => {
    const response = await request(app)
      .get('/api/users')
      .set('Authorization', 'Bearer valid-token');
    
    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });
});`,
};

export const sampleRisks = {
  repositoryId: 'demo-express-api',
  risks: [
    {
      id: 'risk-1',
      type: 'security' as const,
      category: 'Hardcoded Secrets',
      severity: 'high' as const,
      file: 'src/config/database.ts',
      line: 12,
      description: 'Database connection string appears to be hardcoded. This exposes sensitive credentials.',
      codeSnippet: `const connectionString = "mongodb://admin:password123@localhost:27017/mydb";`,
      suggestion: 'Move connection string to environment variables using process.env.MONGODB_URI',
      impact: 'Credentials could be exposed in version control, leading to unauthorized database access',
    },
    {
      id: 'risk-2',
      type: 'security' as const,
      category: 'Missing Input Validation',
      severity: 'medium' as const,
      file: 'src/routes/users.ts',
      line: 45,
      description: 'User input is not validated before processing, potentially allowing injection attacks.',
      suggestion: 'Add input validation using a library like Joi or express-validator',
      impact: 'Could lead to SQL injection, XSS, or other injection attacks',
    },
    {
      id: 'risk-3',
      type: 'code_quality' as const,
      category: 'Code Duplication',
      severity: 'low' as const,
      file: 'src/routes/auth.ts',
      line: 78,
      description: 'Similar error handling logic is repeated across multiple routes.',
      suggestion: 'Extract error handling into a middleware function',
      impact: 'Increases maintenance burden and potential for inconsistencies',
    },
    {
      id: 'risk-4',
      type: 'performance' as const,
      category: 'Missing Database Indexes',
      severity: 'medium' as const,
      file: 'src/models/User.ts',
      description: 'Email field is frequently queried but lacks a database index.',
      suggestion: 'Add index on email field: schema.index({ email: 1 })',
      impact: 'Slow query performance as user base grows',
    },
    {
      id: 'risk-5',
      type: 'maintainability' as const,
      category: 'Complex Function',
      severity: 'low' as const,
      file: 'src/services/userService.ts',
      line: 156,
      description: 'Function has cyclomatic complexity of 15, making it hard to test and maintain.',
      suggestion: 'Break down into smaller, single-responsibility functions',
      impact: 'Difficult to understand, test, and modify',
    },
  ],
  summary: {
    total: 5,
    critical: 0,
    high: 1,
    medium: 2,
    low: 2,
  },
  analyzedAt: new Date(),
};

// Made with Bob
