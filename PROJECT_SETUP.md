# RepoMind - Project Setup Guide

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- Git installed
- IBM Bob API key (already configured in `repomind.json`)
- GitHub account (for testing with repositories)

---

## 🚀 Quick Start Commands

### 1. Initialize Root Package.json (Monorepo)

```bash
npm init -y
```

Update root `package.json`:
```json
{
  "name": "repomind-monorepo",
  "version": "1.0.0",
  "private": true,
  "workspaces": [
    "frontend",
    "backend"
  ],
  "scripts": {
    "dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\"",
    "dev:frontend": "cd frontend && npm run dev",
    "dev:backend": "cd backend && npm run dev",
    "build": "npm run build:backend && npm run build:frontend",
    "build:frontend": "cd frontend && npm run build",
    "build:backend": "cd backend && npm run build",
    "start": "npm run start:backend",
    "start:backend": "cd backend && npm run start",
    "install:all": "npm install && cd frontend && npm install && cd ../backend && npm install"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
```

### 2. Create Frontend (Next.js + TypeScript + TailwindCSS)

```bash
# Create Next.js app with TypeScript and TailwindCSS
npx create-next-app@latest frontend --typescript --tailwind --app --no-src-dir --import-alias "@/*"

# Navigate to frontend
cd frontend

# Install additional dependencies
npm install axios monaco-editor @monaco-editor/react mermaid react-icons lucide-react
npm install -D @types/node

cd ..
```

### 3. Create Backend (Express + TypeScript)

```bash
# Create backend directory
mkdir backend
cd backend

# Initialize package.json
npm init -y

# Install dependencies
npm install express cors dotenv simple-git axios
npm install -D typescript @types/express @types/cors @types/node ts-node nodemon

# Initialize TypeScript
npx tsc --init

cd ..
```

### 4. Install Root Dependencies

```bash
npm install
```

---

## 📁 Directory Structure Creation

Run these commands from the root directory:

```bash
# Backend structure
mkdir -p backend/src/routes
mkdir -p backend/src/services
mkdir -p backend/src/utils
mkdir -p backend/src/types
mkdir -p backend/src/config
mkdir -p backend/temp

# Frontend structure (if not auto-created)
mkdir -p frontend/src/components/ui
mkdir -p frontend/src/lib

# Shared types
mkdir -p shared

# Documentation
mkdir -p docs
```

---

## ⚙️ Configuration Files

### Backend TypeScript Config (`backend/tsconfig.json`)

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### Backend Package.json Scripts (`backend/package.json`)

```json
{
  "name": "repomind-backend",
  "version": "1.0.0",
  "main": "dist/server.js",
  "scripts": {
    "dev": "nodemon --exec ts-node src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "clean": "rm -rf dist"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "simple-git": "^3.20.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/node": "^20.10.0",
    "ts-node": "^10.9.2",
    "nodemon": "^3.0.2"
  }
}
```

### Frontend Next.js Config (`frontend/next.config.js`)

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:5000/api/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
```

### Frontend TailwindCSS Config (`frontend/tailwind.config.ts`)

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#3B82F6',
        secondary: '#8B5CF6',
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
    },
  },
  plugins: [],
}
export default config
```

---

## 🔐 Environment Variables

### Root `.env` file

```bash
# IBM Bob API Configuration
BOB_API_KEY=bob_prod_bob-apikey_zA1Ax9vasCehUWa3iGhkmVGkwPNBf3Q2EVz9Mv1QaEVZreqxBZp6yiCz1ZNsyzMGx27vRgseADgeRK2S88vpxxQ_CLYVQ8MHsQcqmkF8eyXd6LTU2Skv9hw4PqnnMENmbL8Z
BOB_API_URL=https://api.ibm.com/bob/v1

# Backend Configuration
PORT=5000
NODE_ENV=development

# Frontend Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000

# GitHub Configuration (optional, for rate limiting)
GITHUB_TOKEN=

# Temporary Directory
TEMP_DIR=./backend/temp
```

### `.env.example` file

```bash
# IBM Bob API Configuration
BOB_API_KEY=your_bob_api_key_here
BOB_API_URL=https://api.ibm.com/bob/v1

# Backend Configuration
PORT=5000
NODE_ENV=development

# Frontend Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000

# GitHub Configuration (optional)
GITHUB_TOKEN=

# Temporary Directory
TEMP_DIR=./backend/temp
```

---

## 🔧 Git Configuration

### `.gitignore`

```
# Dependencies
node_modules/
frontend/node_modules/
backend/node_modules/

# Build outputs
frontend/.next/
frontend/out/
backend/dist/

# Environment variables
.env
.env.local
.env.production

# Temporary files
backend/temp/
*.log

# OS files
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo

# Testing
coverage/

# Misc
*.pem
```

---

## 📦 Installation Steps

### Complete Setup (Run from root directory)

```bash
# 1. Install root dependencies
npm install

# 2. Install frontend dependencies
cd frontend
npm install
cd ..

# 3. Install backend dependencies
cd backend
npm install
cd ..

# 4. Create .env file
cp .env.example .env
# Edit .env with your IBM Bob API key

# 5. Create temp directory for cloned repos
mkdir -p backend/temp
```

---

## 🏃 Running the Application

### Development Mode (Both Frontend + Backend)

```bash
# From root directory
npm run dev
```

This will start:
- Backend API on `http://localhost:5000`
- Frontend on `http://localhost:3000`

### Run Individually

```bash
# Backend only
npm run dev:backend

# Frontend only
npm run dev:frontend
```

### Production Build

```bash
# Build both
npm run build

# Start production server
npm run start
```

---

## 🧪 Testing the Setup

### 1. Test Backend API

```bash
# Backend should be running on port 5000
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-05-15T15:00:00.000Z"
}
```

### 2. Test Frontend

Open browser: `http://localhost:3000`

You should see the RepoMind landing page.

### 3. Test IBM Bob Integration

```bash
curl -X POST http://localhost:5000/api/test/bob \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello Bob"}'
```

---

## 📚 Key Dependencies Explained

### Frontend
- **next**: React framework with routing and SSR
- **react**: UI library
- **tailwindcss**: Utility-first CSS framework
- **axios**: HTTP client for API calls
- **monaco-editor**: VS Code's editor component
- **mermaid**: Diagram generation library
- **lucide-react**: Icon library

### Backend
- **express**: Web framework
- **cors**: Enable CORS for frontend
- **dotenv**: Environment variable management
- **simple-git**: Git operations (clone, read)
- **axios**: HTTP client for IBM Bob API
- **typescript**: Type safety
- **nodemon**: Auto-restart during development

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 5000 (backend)
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000 (frontend)
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### Module Not Found

```bash
# Clear node_modules and reinstall
rm -rf node_modules frontend/node_modules backend/node_modules
npm run install:all
```

### TypeScript Errors

```bash
# Rebuild TypeScript
cd backend
npm run clean
npm run build
cd ..
```

### Monaco Editor Issues

```bash
# Monaco editor needs specific webpack config
# Already handled in next.config.js
```

---

## 🎯 Next Steps After Setup

1. ✅ Verify all dependencies installed
2. ✅ Confirm both servers running
3. ✅ Test API health endpoint
4. ✅ Test IBM Bob connection
5. ✅ Open frontend in browser
6. 🚀 Start building features!

---

## 📞 Quick Reference

| Service | URL | Port |
|---------|-----|------|
| Frontend | http://localhost:3000 | 3000 |
| Backend API | http://localhost:5000 | 5000 |
| API Docs | http://localhost:5000/api/docs | 5000 |

---

## 🔗 Useful Commands Cheatsheet

```bash
# Development
npm run dev                 # Start both frontend and backend
npm run dev:frontend        # Start frontend only
npm run dev:backend         # Start backend only

# Building
npm run build              # Build both
npm run build:frontend     # Build frontend only
npm run build:backend      # Build backend only

# Production
npm run start              # Start production server

# Maintenance
npm run install:all        # Install all dependencies
npm run clean              # Clean build artifacts
```
