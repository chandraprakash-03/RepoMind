# RepoMind - Configuration Guide

This document contains all the configuration files needed for RepoMind. Since Plan mode can only create Markdown files, you'll need to create these files manually or switch to Code mode to implement them.

---

## 📁 Root Configuration Files

### `.env` (Environment Variables)

Create this file in the root directory:

```env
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

### `.env.example` (Template)

```env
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

### `.gitignore`

```gitignore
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

### Root `package.json`

```json
{
  "name": "repomind-monorepo",
  "version": "1.0.0",
  "private": true,
  "description": "AI-powered codebase intelligence assistant",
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
    "install:all": "npm install && cd frontend && npm install && cd ../backend && npm install",
    "clean": "rm -rf node_modules frontend/node_modules backend/node_modules frontend/.next backend/dist"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  },
  "keywords": [
    "ai",
    "codebase",
    "analysis",
    "ibm-bob",
    "hackathon"
  ],
  "author": "Your Name",
  "license": "MIT"
}
```

---

## 🔧 Backend Configuration Files

### `backend/package.json`

```json
{
  "name": "repomind-backend",
  "version": "1.0.0",
  "description": "RepoMind backend API server",
  "main": "dist/server.js",
  "scripts": {
    "dev": "nodemon --exec ts-node src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "clean": "rm -rf dist",
    "type-check": "tsc --noEmit"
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

### `backend/tsconfig.json`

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
    "moduleResolution": "node",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

---

## 🎨 Frontend Configuration Files

### `frontend/package.json`

```json
{
  "name": "repomind-frontend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "next": "^14.0.0",
    "axios": "^1.6.0",
    "monaco-editor": "^0.44.0",
    "@monaco-editor/react": "^4.6.0",
    "mermaid": "^10.6.0",
    "lucide-react": "^0.294.0",
    "react-icons": "^4.12.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "@types/node": "^20.10.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "tailwindcss": "^3.3.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0",
    "eslint": "^8.55.0",
    "eslint-config-next": "^14.0.0"
  }
}
```

### `frontend/next.config.js`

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
  webpack: (config) => {
    // Monaco Editor configuration
    config.module.rules.push({
      test: /\.ttf$/,
      type: 'asset/resource',
    });
    return config;
  },
};

module.exports = nextConfig;
```

### `frontend/tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### `frontend/tailwind.config.ts`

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
        primary: {
          DEFAULT: '#3B82F6',
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A',
        },
        secondary: {
          DEFAULT: '#8B5CF6',
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#4C1D95',
        },
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

export default config
```

### `frontend/postcss.config.js`

```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

### `frontend/.eslintrc.json`

```json
{
  "extends": "next/core-web-vitals"
}
```

---

## 📦 Shared Configuration

### `shared/types.ts`

```typescript
// Shared TypeScript types between frontend and backend

export interface Repository {
  id: string;
  url: string;
  name: string;
  owner: string;
  description: string;
  language: string;
  frameworks: string[];
  languages: Record<string, number>;
  structure: FileNode[];
  summary: string;
  analyzedAt: Date;
}

export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  extension?: string;
  size?: number;
  children?: FileNode[];
}

export interface Explanation {
  purpose: string;
  logic: string;
  functions: FunctionInfo[];
  classes: ClassInfo[];
  dependencies: Dependency[];
  improvements: string[];
}

export interface FunctionInfo {
  name: string;
  description: string;
  parameters: string[];
  returns: string;
  complexity?: number;
}

export interface ClassInfo {
  name: string;
  description: string;
  methods: string[];
  properties: string[];
}

export interface Dependency {
  name: string;
  type: 'external' | 'internal';
  usage: string;
}

export interface Risk {
  id: string;
  type: 'security' | 'code_quality' | 'performance' | 'maintainability';
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  file: string;
  line?: number;
  column?: number;
  description: string;
  codeSnippet?: string;
  suggestion: string;
  impact?: string;
}

export interface TestCase {
  name: string;
  type: 'positive' | 'negative' | 'edge';
  input: any;
  expected: any;
}

export interface Documentation {
  content: string;
  sections: string[];
  format: 'markdown' | 'html';
}
```

---

## 🚀 Quick Setup Script

Create a file called `setup.sh` (for Mac/Linux) or `setup.bat` (for Windows):

### `setup.sh` (Mac/Linux)

```bash
#!/bin/bash

echo "🚀 Setting up RepoMind..."

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Setup frontend
echo "🎨 Setting up frontend..."
cd frontend
npm install
cd ..

# Setup backend
echo "⚙️ Setting up backend..."
cd backend
npm install
cd ..

# Create temp directory
echo "📁 Creating temp directory..."
mkdir -p backend/temp

# Copy environment file
echo "🔐 Setting up environment variables..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Created .env file. Please update with your IBM Bob API key."
else
    echo "⚠️ .env file already exists. Skipping..."
fi

echo "✅ Setup complete!"
echo ""
echo "To start the application:"
echo "  npm run dev"
echo ""
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:5000"
```

### `setup.bat` (Windows)

```batch
@echo off
echo 🚀 Setting up RepoMind...

echo 📦 Installing root dependencies...
call npm install

echo 🎨 Setting up frontend...
cd frontend
call npm install
cd ..

echo ⚙️ Setting up backend...
cd backend
call npm install
cd ..

echo 📁 Creating temp directory...
if not exist "backend\temp" mkdir backend\temp

echo 🔐 Setting up environment variables...
if not exist ".env" (
    copy .env.example .env
    echo ✅ Created .env file. Please update with your IBM Bob API key.
) else (
    echo ⚠️ .env file already exists. Skipping...
)

echo ✅ Setup complete!
echo.
echo To start the application:
echo   npm run dev
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
```

---

## 📝 Additional Configuration Notes

### VS Code Settings (Optional)

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "files.exclude": {
    "**/node_modules": true,
    "**/.next": true,
    "**/dist": true
  }
}
```

### Prettier Configuration (Optional)

Create `.prettierrc`:

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false
}
```

---

## ✅ Configuration Checklist

Before starting development, ensure:

- [ ] All configuration files created
- [ ] Dependencies installed (`npm run install:all`)
- [ ] `.env` file created with IBM Bob API key
- [ ] `backend/temp` directory exists
- [ ] Both servers can start (`npm run dev`)
- [ ] Frontend can reach backend API
- [ ] IBM Bob API connection works

---

## 🔧 Troubleshooting Configuration

### TypeScript Errors
- Run `npm run type-check` in both frontend and backend
- Ensure all `@types/*` packages are installed

### Module Resolution Issues
- Clear node_modules: `npm run clean`
- Reinstall: `npm run install:all`

### Port Conflicts
- Change PORT in `.env` if 5000 is taken
- Update NEXT_PUBLIC_API_URL accordingly

### CORS Issues
- Verify backend CORS configuration
- Check Next.js rewrites in `next.config.js`

---

## 📚 Next Steps

After configuration:

1. Review [IMPLEMENTATION_ROADMAP.md](IMPLEMENTATION_ROADMAP.md) for development plan
2. Start with Day 1 tasks
3. Follow the 7-day implementation schedule
4. Refer to [ARCHITECTURE.md](ARCHITECTURE.md) for system design
5. Use [docs/API.md](docs/API.md) for API reference
