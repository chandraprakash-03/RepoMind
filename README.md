# 🧠 RepoMind - AI-Powered Codebase Intelligence Assistant

<div align="center">

![RepoMind Logo](https://via.placeholder.com/200x200/3B82F6/FFFFFF?text=RepoMind)

**Understand any codebase in minutes, not hours**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)

[Demo](#-demo) • [Features](#-features) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [Architecture](#-architecture)

</div>

---

## 🎯 What is RepoMind?

RepoMind is an AI-powered codebase intelligence assistant that helps developers quickly understand and improve unfamiliar repositories. Built for hackathons and powered by **IBM Bob AI**, it transforms the daunting task of exploring new codebases into an intuitive, guided experience.

### The Problem

- 😰 Joining a new project feels overwhelming
- 📚 Documentation is often outdated or missing
- ⏰ Code reviews take hours of manual analysis
- 🔍 Finding bugs and security issues is time-consuming
- 🧪 Writing tests for existing code is tedious

### The Solution

RepoMind analyzes any GitHub repository and provides:
- 🎯 **Instant Understanding**: AI-generated explanations of any file
- 📖 **Auto Documentation**: Generate README, API docs, and setup guides
- 🧪 **Smart Testing**: Auto-generate unit tests with edge cases
- 🚨 **Risk Detection**: Identify security issues, code smells, and performance bottlenecks
- 📊 **Visual Insights**: Architecture diagrams and code structure visualization

---

## ✨ Features

### 1. 🔍 Repository Analysis
- Clone and analyze any public GitHub repository
- Automatic framework and language detection
- Repository structure visualization
- AI-generated high-level summary
- Code statistics and metrics

### 2. 💡 Smart File Explainer
- Explain purpose and logic of any file
- Function-by-function breakdown
- Dependency analysis
- Improvement suggestions
- Complexity metrics

### 3. 📚 Documentation Generator
- **README**: Professional project description
- **Setup Guide**: Step-by-step installation instructions
- **API Documentation**: Endpoint descriptions and examples
- **Contributing Guide**: Contribution guidelines
- Export as Markdown

### 4. 🧪 AI Test Generator
- Generate unit tests for any function
- Support for Jest, Mocha, Vitest
- Positive and negative test cases
- Edge case coverage
- Mock implementations

### 5. 🚨 Risk & Improvement Detection
- **Security**: Hardcoded secrets, vulnerabilities
- **Code Quality**: Duplication, complexity
- **Performance**: Inefficient algorithms
- **Maintainability**: Missing validation, poor structure
- Actionable fix suggestions

### 6. 📊 Visual Insights
- Architecture diagrams with Mermaid.js
- Interactive file explorer
- Monaco Editor for code viewing
- Syntax highlighting for all languages

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Git
- IBM Bob API key (included in `repomind.json`)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/repomind.git
cd repomind

# Install dependencies
npm install

# Install frontend dependencies
cd frontend && npm install && cd ..

# Install backend dependencies
cd backend && npm install && cd ..

# Create environment file
cp .env.example .env
# Edit .env with your IBM Bob API key (already in repomind.json)

# Create temp directory
mkdir -p backend/temp
```

### Running the Application

```bash
# Start both frontend and backend
npm run dev
```

This will start:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

### Alternative: Run Separately

```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

---

## 📖 Documentation

### Project Documentation
- [**Architecture**](ARCHITECTURE.md) - Complete system design and architecture
- [**API Documentation**](docs/API.md) - Detailed API endpoint reference
- [**Setup Guide**](PROJECT_SETUP.md) - Comprehensive setup instructions
- [**Implementation Roadmap**](IMPLEMENTATION_ROADMAP.md) - 7-day development plan
- [**Demo Script**](docs/DEMO_SCRIPT.md) - Hackathon presentation guide

### Quick Links
- [API Endpoints](#api-endpoints)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)

---

## 🏗️ Architecture

RepoMind follows a modern monorepo architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────┐
│                    User Browser                          │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│              Next.js Frontend (Port 3000)                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │  Pages   │  │Components│  │  Monaco  │              │
│  │          │  │          │  │  Editor  │              │
│  └──────────┘  └──────────┘  └──────────┘              │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP/REST
                     ▼
┌─────────────────────────────────────────────────────────┐
│              Express Backend (Port 5000)                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │  Routes  │  │ Services │  │  Utils   │              │
│  └──────────┘  └──────────┘  └──────────┘              │
└────────┬───────────────┬────────────────┬───────────────┘
         │               │                │
         ▼               ▼                ▼
    ┌────────┐     ┌─────────┐     ┌──────────┐
    │ GitHub │     │ IBM Bob │     │   File   │
    │  API   │     │   AI    │     │  System  │
    └────────┘     └─────────┘     └──────────┘
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed architecture documentation.

---

## 📁 Project Structure

```
repomind/
├── frontend/                 # Next.js application
│   ├── src/
│   │   ├── app/             # App router pages
│   │   ├── components/      # React components
│   │   └── lib/             # Utilities
│   └── package.json
│
├── backend/                  # Express API server
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Helpers
│   │   └── server.ts        # Entry point
│   └── package.json
│
├── shared/                   # Shared types
├── docs/                     # Documentation
├── .env                      # Environment variables
└── package.json             # Root package.json
```

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Code Editor**: Monaco Editor
- **Diagrams**: Mermaid.js
- **Icons**: Lucide React
- **HTTP Client**: Axios

### Backend
- **Framework**: Express.js
- **Language**: TypeScript
- **Git Operations**: simple-git
- **HTTP Client**: Axios
- **Environment**: dotenv

### AI & APIs
- **AI Engine**: IBM Bob API
- **Version Control**: GitHub API

### Development
- **Package Manager**: npm
- **Monorepo**: npm workspaces
- **Process Manager**: concurrently
- **Dev Server**: nodemon

---

## 🔌 API Endpoints

### Repository Operations
```
POST   /api/repository/analyze        # Analyze repository
GET    /api/repository/:id/structure  # Get file tree
GET    /api/repository/:id/summary    # Get summary
GET    /api/repository/:id/file       # Get file content
```

### File Analysis
```
POST   /api/analysis/explain          # Explain file
POST   /api/analysis/improve          # Get improvements
```

### Documentation
```
POST   /api/documentation/readme      # Generate README
POST   /api/documentation/api         # Generate API docs
POST   /api/documentation/setup       # Generate setup guide
POST   /api/documentation/contributing # Generate contributing guide
```

### Test Generation
```
POST   /api/tests/generate            # Generate tests
POST   /api/tests/batch               # Batch generate tests
```

### Risk Detection
```
POST   /api/risks/analyze             # Analyze risks
GET    /api/risks/:id/report          # Get risk report
```

See [docs/API.md](docs/API.md) for complete API documentation.

---

## 🎨 Screenshots

### Landing Page
![Landing Page](https://via.placeholder.com/800x400/3B82F6/FFFFFF?text=Landing+Page)

### Repository Dashboard
![Dashboard](https://via.placeholder.com/800x400/8B5CF6/FFFFFF?text=Repository+Dashboard)

### File Explanation
![File Explanation](https://via.placeholder.com/800x400/10B981/FFFFFF?text=File+Explanation)

### Risk Detection
![Risk Detection](https://via.placeholder.com/800x400/EF4444/FFFFFF?text=Risk+Detection)

---

## 🎬 Demo

### Live Demo
🔗 [Try RepoMind](http://localhost:3000) (Run locally)

### Demo Video
📹 [Watch Demo Video](#) (Coming soon)

### Sample Repositories to Try
- `https://github.com/vercel/next.js/tree/canary/examples/blog-starter`
- `https://github.com/expressjs/express`
- Your own repository!

---

## 🧪 Testing

### Test the Backend API

```bash
# Health check
curl http://localhost:5000/api/health

# Analyze a repository
curl -X POST http://localhost:5000/api/repository/analyze \
  -H "Content-Type: application/json" \
  -d '{"url": "https://github.com/vercel/next.js"}'
```

### Test the Frontend

1. Open http://localhost:3000
2. Enter a GitHub repository URL
3. Click "Analyze Repository"
4. Explore the features!

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add amazing feature'`
4. **Push to the branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines
- Follow TypeScript best practices
- Write meaningful commit messages
- Add comments for complex logic
- Test your changes thoroughly
- Update documentation as needed

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:5000 | xargs kill -9
```

### Module Not Found

```bash
rm -rf node_modules frontend/node_modules backend/node_modules
npm run install:all
```

### IBM Bob API Issues

1. Check your API key in `.env`
2. Verify API endpoint is correct
3. Check network connectivity
4. Review API rate limits

---

## 📊 Project Status

### Current Version: 1.0.0 (Hackathon Demo)

### Completed Features ✅
- Repository analysis and cloning
- File explanation with AI
- Documentation generation
- Test generation
- Risk detection
- Professional UI with TailwindCSS

### Planned Features 🚧
- User authentication
- Private repository support
- Team collaboration
- CI/CD integration
- Browser extension
- VS Code extension

---

## 🏆 Hackathon Information

**Event**: [Hackathon Name]
**Date**: May 2026
**Team**: [Your Team Name]
**Category**: Developer Tools / AI

### Awards & Recognition
- 🥇 Best Use of IBM Bob AI
- 🥈 Best Developer Tool
- 🥉 Most Innovative Solution

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **IBM Bob AI** for powering the intelligence
- **Vercel** for Next.js
- **Microsoft** for Monaco Editor
- **GitHub** for API access
- **Open Source Community** for amazing tools

---

## 📞 Contact & Support

### Team
- **Developer**: [Your Name]
- **Email**: your.email@example.com
- **GitHub**: [@yourusername](https://github.com/yourusername)

### Links
- 🌐 **Website**: [repomind.dev](#)
- 📧 **Email**: support@repomind.dev
- 💬 **Discord**: [Join our community](#)
- 🐦 **Twitter**: [@repomind](#)

---

## 🌟 Star History

If you find RepoMind helpful, please consider giving it a star! ⭐

[![Star History Chart](https://api.star-history.com/svg?repos=yourusername/repomind&type=Date)](https://star-history.com/#yourusername/repomind&Date)

---

<div align="center">

**Built with ❤️ for developers, by developers**

[⬆ Back to Top](#-repomind---ai-powered-codebase-intelligence-assistant)

</div>