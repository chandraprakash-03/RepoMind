# RepoMind - Complete Setup Guide

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** - [Download](https://git-scm.com/)
- **Code Editor** (VS Code recommended) - [Download](https://code.visualstudio.com/)

## 🚀 Quick Start (5 minutes)

### Step 1: Clone the Repository

```bash
git clone <your-repo-url>
cd RepoMind
```

### Step 2: Install Dependencies

```bash
# Install all dependencies (root, frontend, and backend)
npm install
```

This will install dependencies for:
- Root workspace
- Frontend (Next.js)
- Backend (Express)

### Step 3: Get OpenRouter API Key

1. Visit [OpenRouter](https://openrouter.ai/keys)
2. Sign up for a free account (no credit card required)
3. Click "Create Key"
4. Copy your API key (starts with `sk-or-v1-...`)

### Step 4: Configure Environment Variables

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Open `.env` and add your API key:
```env
OPENROUTER_API_KEY=sk-or-v1-your-actual-key-here
```

### Step 5: Start the Application

```bash
# Start both frontend and backend servers
npm run dev
```

This will start:
- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:3000

### Step 6: Test the Application

1. Open your browser to http://localhost:3000
2. Enter a GitHub repository URL (e.g., `https://github.com/vercel/next.js`)
3. Click "Analyze"
4. Explore the dashboard!

---

## 🔧 Detailed Setup

### Manual Installation

If you prefer to install dependencies separately:

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install

# Return to root
cd ..
```

### Running Servers Separately

If you want to run frontend and backend separately:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

---

## 🌐 Environment Variables

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `OPENROUTER_API_KEY` | Your OpenRouter API key | `sk-or-v1-...` |
| `OPENROUTER_API_URL` | OpenRouter API endpoint | `https://openrouter.ai/api/v1` |
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `NEXT_PUBLIC_API_URL` | Frontend API URL | `http://localhost:5000` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GITHUB_TOKEN` | GitHub personal access token (for higher rate limits) | None |
| `TEMP_DIR` | Directory for cloned repositories | `./backend/temp` |

### Getting a GitHub Token (Optional)

1. Go to [GitHub Settings > Developer Settings > Personal Access Tokens](https://github.com/settings/tokens)
2. Click "Generate new token (classic)"
3. Select scopes: `public_repo`
4. Copy the token and add to `.env`:
```env
GITHUB_TOKEN=ghp_your_token_here
```

---

## 📦 Project Structure

```
RepoMind/
├── frontend/          # Next.js application
│   ├── app/          # App router pages
│   ├── components/   # React components
│   └── lib/          # Utilities and API client
├── backend/          # Express API server
│   └── src/
│       ├── routes/   # API endpoints
│       ├── services/ # Business logic
│       └── utils/    # Helper functions
├── shared/           # Shared TypeScript types
├── docs/            # Documentation
└── .env             # Environment variables
```

---

## 🧪 Testing the Setup

### 1. Check Backend Health

```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 2. Test OpenRouter Connection

```bash
curl -X POST http://localhost:5000/api/test/ai
```

Expected response:
```json
{
  "success": true,
  "message": "OpenRouter AI is configured",
  "configured": true
}
```

### 3. Test Repository Analysis

Use the frontend at http://localhost:3000 or test via API:

```bash
curl -X POST http://localhost:5000/api/repository/analyze \
  -H "Content-Type: application/json" \
  -d '{"url": "https://github.com/vercel/next.js"}'
```

---

## 🐛 Troubleshooting

### Issue: "Cannot find module" errors

**Solution:**
```bash
# Clean install
rm -rf node_modules frontend/node_modules backend/node_modules
npm install
```

### Issue: Port 5000 already in use

**Solution:**
```bash
# Change port in .env
PORT=5001

# Or kill the process using port 5000
# On Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# On Mac/Linux:
lsof -ti:5000 | xargs kill -9
```

### Issue: "OpenRouter API error: 404"

**Solution:**
1. Verify your API key is correct in `.env`
2. Ensure you have credits/free tier access
3. Check OpenRouter status at https://openrouter.ai/status

### Issue: Frontend not connecting to backend

**Solution:**
1. Verify backend is running on port 5000
2. Check `NEXT_PUBLIC_API_URL` in `.env`
3. Clear browser cache and reload

### Issue: Repository cloning fails

**Solution:**
1. Ensure Git is installed: `git --version`
2. Check repository URL is valid
3. For private repos, add GitHub token to `.env`

---

## 🔄 Development Workflow

### Making Changes

1. **Backend changes**: Server auto-restarts (nodemon)
2. **Frontend changes**: Hot reload enabled (Next.js)
3. **Shared types**: Restart both servers after changes

### Adding Dependencies

```bash
# Frontend dependency
cd frontend
npm install <package-name>

# Backend dependency
cd backend
npm install <package-name>

# Root dependency
npm install <package-name> -w root
```

### Building for Production

```bash
# Build frontend
cd frontend
npm run build

# Build backend
cd backend
npm run build

# Start production servers
npm run start
```

---

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Express Documentation](https://expressjs.com/)
- [OpenRouter API Docs](https://openrouter.ai/docs)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)

---

## 🆘 Getting Help

If you encounter issues:

1. Check this guide's troubleshooting section
2. Review the [API Documentation](docs/API.md)
3. Check the [Architecture Documentation](ARCHITECTURE.md)
4. Open an issue on GitHub

---

## ✅ Setup Checklist

- [ ] Node.js v18+ installed
- [ ] Git installed
- [ ] Repository cloned
- [ ] Dependencies installed (`npm install`)
- [ ] OpenRouter API key obtained
- [ ] `.env` file configured
- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] Health check passes
- [ ] Test repository analysis works

---

## 🎉 You're Ready!

Once all checklist items are complete, you're ready to use RepoMind!

**Next Steps:**
1. Open http://localhost:3000
2. Enter a GitHub repository URL
3. Click "Analyze"
4. Explore the AI-powered insights!

**For Demo Preparation:**
- Review [DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md)
- Check [ARCHITECTURE.md](ARCHITECTURE.md) for technical details
- See [API.md](docs/API.md) for API documentation

Happy coding! 🚀