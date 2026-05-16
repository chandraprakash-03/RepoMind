# RepoMind - Testing Guide

## 🧪 Testing Overview

This guide covers how to test RepoMind both manually and with demo data.

## 🚀 Quick Test (5 minutes)

### 1. Start the Application

```bash
npm run dev
```

Verify both servers are running:
- Backend: http://localhost:5000
- Frontend: http://localhost:3000

### 2. Test Backend Health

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

### 3. Test Demo Data (No API Key Required)

```bash
# Get demo repository
curl http://localhost:5000/api/demo/repository

# Get all demo data
curl http://localhost:5000/api/demo/all
```

### 4. Test Frontend

1. Open http://localhost:3000
2. You should see the landing page
3. Enter any GitHub URL (e.g., `https://github.com/vercel/next.js`)
4. Click "Analyze"

---

## 📋 Manual Testing Checklist

### Backend API Tests

#### Health Check
- [ ] GET `/api/health` returns 200
- [ ] Response includes status and timestamp

#### Demo Endpoints
- [ ] GET `/api/demo/repository` returns sample data
- [ ] GET `/api/demo/explanation` returns sample explanation
- [ ] GET `/api/demo/documentation` returns sample docs
- [ ] GET `/api/demo/tests` returns sample tests
- [ ] GET `/api/demo/risks` returns sample risks
- [ ] GET `/api/demo/all` returns complete dataset

#### Repository Operations (Requires API Key)
- [ ] POST `/api/repository/analyze` with valid GitHub URL
- [ ] GET `/api/repository/:id` returns repository data
- [ ] GET `/api/repository/:id/structure` returns file tree
- [ ] GET `/api/repository/:id/file?filePath=...` returns file content

#### Analysis Operations
- [ ] POST `/api/analysis/explain` returns file explanation
- [ ] POST `/api/analysis/complexity` returns complexity metrics

#### Documentation Operations
- [ ] POST `/api/documentation/readme` generates README
- [ ] POST `/api/documentation/api` generates API docs
- [ ] POST `/api/documentation/setup` generates setup guide
- [ ] POST `/api/documentation/contributing` generates contributing guide

#### Test Generation
- [ ] POST `/api/tests/generate` generates unit tests
- [ ] POST `/api/tests/batch` generates tests for multiple files

#### Risk Analysis
- [ ] POST `/api/risks/analyze` identifies code risks
- [ ] GET `/api/risks/:id/report` returns risk report

### Frontend Tests

#### Landing Page
- [ ] Page loads without errors
- [ ] Input field accepts GitHub URLs
- [ ] "Analyze" button is clickable
- [ ] Loading state shows during analysis
- [ ] Error messages display correctly

#### Dashboard
- [ ] Overview tab shows repository summary
- [ ] Files tab displays file explorer
- [ ] Monaco Editor loads and displays code
- [ ] Documentation tab shows generated docs
- [ ] Tests tab displays test cases
- [ ] Risks tab shows risk analysis

#### Components
- [ ] FileExplorer renders file tree
- [ ] CodeViewer displays syntax highlighting
- [ ] ExplanationPanel shows AI insights
- [ ] DocumentationPanel displays all doc types
- [ ] TestsPanel shows test cases
- [ ] RisksPanel displays risks with filtering

#### Error Handling
- [ ] Invalid GitHub URL shows error
- [ ] Network errors display user-friendly messages
- [ ] Loading spinners appear during operations
- [ ] Error boundary catches React errors

---

## 🎯 Test Scenarios

### Scenario 1: Demo Mode (No API Key)

**Purpose**: Test application without OpenRouter API key

**Steps**:
1. Remove or comment out `OPENROUTER_API_KEY` in `.env`
2. Restart backend server
3. Use demo endpoints to get sample data
4. Verify frontend can display demo data

**Expected**: Application works with sample data, shows warning about missing API key

### Scenario 2: Small Repository

**Purpose**: Test with a small, simple repository

**Steps**:
1. Add OpenRouter API key to `.env`
2. Restart backend
3. Analyze: `https://github.com/sindresorhus/is`
4. Explore all dashboard tabs

**Expected**: Fast analysis, all features work correctly

### Scenario 3: Large Repository

**Purpose**: Test performance with a large codebase

**Steps**:
1. Analyze: `https://github.com/vercel/next.js`
2. Monitor loading times
3. Check memory usage
4. Verify all features still work

**Expected**: Longer analysis time, but no crashes or errors

### Scenario 4: Private Repository

**Purpose**: Test with private repository access

**Steps**:
1. Add GitHub token to `.env`
2. Analyze a private repository URL
3. Verify access works

**Expected**: Repository clones successfully with authentication

### Scenario 5: Error Handling

**Purpose**: Test error scenarios

**Steps**:
1. Enter invalid GitHub URL
2. Enter non-existent repository
3. Disconnect internet during analysis
4. Enter malformed input

**Expected**: User-friendly error messages, no crashes

---

## 🔍 API Testing with cURL

### Analyze Repository

```bash
curl -X POST http://localhost:5000/api/repository/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://github.com/vercel/next.js",
    "branch": "canary"
  }'
```

### Explain File

```bash
curl -X POST http://localhost:5000/api/analysis/explain \
  -H "Content-Type: application/json" \
  -d '{
    "repositoryId": "repo-id",
    "filePath": "src/index.ts",
    "includeImprovements": true
  }'
```

### Generate Documentation

```bash
curl -X POST http://localhost:5000/api/documentation/readme \
  -H "Content-Type: application/json" \
  -d '{
    "repositoryId": "repo-id"
  }'
```

### Generate Tests

```bash
curl -X POST http://localhost:5000/api/tests/generate \
  -H "Content-Type: application/json" \
  -d '{
    "repositoryId": "repo-id",
    "filePath": "src/utils.ts",
    "framework": "jest"
  }'
```

### Analyze Risks

```bash
curl -X POST http://localhost:5000/api/risks/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "repositoryId": "repo-id",
    "scope": "full"
  }'
```

---

## 🐛 Common Issues and Solutions

### Issue: "OpenRouter API error: 401"

**Cause**: Invalid or missing API key

**Solution**:
1. Verify API key in `.env`
2. Check key is valid at https://openrouter.ai/keys
3. Ensure no extra spaces in `.env` file

### Issue: "Repository not found"

**Cause**: Invalid repository URL or ID

**Solution**:
1. Verify GitHub URL is correct
2. Check repository is public (or add GitHub token for private)
3. Ensure repository exists

### Issue: "Port already in use"

**Cause**: Another process using port 5000 or 3000

**Solution**:
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or change port in .env
PORT=5001
```

### Issue: Frontend not loading

**Cause**: Build errors or missing dependencies

**Solution**:
```bash
cd frontend
rm -rf .next node_modules
npm install
npm run dev
```

---

## 📊 Performance Testing

### Load Testing

Test with multiple concurrent requests:

```bash
# Install Apache Bench
# Mac: brew install httpd
# Ubuntu: sudo apt-get install apache2-utils

# Test health endpoint
ab -n 100 -c 10 http://localhost:5000/api/health

# Test demo endpoint
ab -n 50 -c 5 http://localhost:5000/api/demo/repository
```

### Memory Monitoring

Monitor memory usage during analysis:

```bash
# Mac/Linux
top -pid $(pgrep -f "node.*backend")

# Or use Node.js built-in
node --inspect backend/dist/server.js
```

---

## ✅ Pre-Demo Checklist

Before presenting:

- [ ] Both servers start without errors
- [ ] Health check passes
- [ ] Demo data endpoints work
- [ ] Can analyze a test repository
- [ ] All dashboard tabs load
- [ ] No console errors in browser
- [ ] Error messages are user-friendly
- [ ] Loading states appear correctly
- [ ] UI is responsive on different screen sizes

---

## 🎬 Demo Test Script

**5-Minute Demo Test**:

1. **Start** (30 seconds)
   - Open http://localhost:3000
   - Show landing page

2. **Analyze** (1 minute)
   - Enter: `https://github.com/sindresorhus/is`
   - Click "Analyze"
   - Show loading state

3. **Overview** (1 minute)
   - Show AI-generated summary
   - Highlight detected frameworks
   - Show statistics

4. **Files** (1 minute)
   - Browse file explorer
   - Open a file in Monaco Editor
   - Click "Explain" button
   - Show AI explanation

5. **Documentation** (30 seconds)
   - Switch to Docs tab
   - Show generated README
   - Switch between doc types

6. **Tests** (30 seconds)
   - Switch to Tests tab
   - Show generated test cases
   - Highlight test code

7. **Risks** (30 seconds)
   - Switch to Risks tab
   - Show risk analysis
   - Filter by severity

8. **Wrap Up** (30 seconds)
   - Highlight key features
   - Mention AI-powered insights

---

## 📝 Test Results Template

```markdown
## Test Results - [Date]

### Environment
- Node.js: v18.x
- OS: [Your OS]
- Browser: [Your Browser]

### Backend Tests
- Health Check: ✅ Pass
- Demo Endpoints: ✅ Pass
- Repository Analysis: ✅ Pass
- File Explanation: ✅ Pass
- Documentation Generation: ✅ Pass
- Test Generation: ✅ Pass
- Risk Analysis: ✅ Pass

### Frontend Tests
- Landing Page: ✅ Pass
- Dashboard: ✅ Pass
- File Explorer: ✅ Pass
- Code Viewer: ✅ Pass
- All Panels: ✅ Pass

### Performance
- Small Repo Analysis: ~30 seconds
- Large Repo Analysis: ~2 minutes
- Memory Usage: ~200MB

### Issues Found
- None

### Notes
- All features working as expected
- Ready for demo
```

---

## 🆘 Need Help?

- Check [SETUP_GUIDE.md](SETUP_GUIDE.md) for setup issues
- Review [API.md](docs/API.md) for API details
- See [ARCHITECTURE.md](ARCHITECTURE.md) for technical info

Happy testing! 🚀