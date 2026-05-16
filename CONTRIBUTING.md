# Contributing to RepoMind

Thank you for your interest in contributing to RepoMind! This document provides guidelines and instructions for contributing.

## 🤝 How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:
- Clear description of the bug
- Steps to reproduce
- Expected vs actual behavior
- Screenshots (if applicable)
- Environment details (OS, Node version, etc.)

### Suggesting Features

We welcome feature suggestions! Please create an issue with:
- Clear description of the feature
- Use case and benefits
- Proposed implementation (optional)
- Mockups or examples (optional)

### Submitting Pull Requests

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/your-feature-name`
3. **Make your changes**
4. **Test thoroughly**
5. **Commit with clear messages**: `git commit -m "Add: feature description"`
6. **Push to your fork**: `git push origin feature/your-feature-name`
7. **Create a Pull Request**

## 📝 Development Guidelines

### Code Style

- **TypeScript**: Use strict typing, avoid `any` when possible
- **Naming**: Use camelCase for variables/functions, PascalCase for components/classes
- **Comments**: Add comments for complex logic
- **Formatting**: Use Prettier (runs automatically)

### Commit Messages

Follow conventional commits:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting)
- `refactor:` Code refactoring
- `test:` Adding tests
- `chore:` Maintenance tasks

Examples:
```
feat: add Mermaid diagram visualization
fix: resolve API timeout issue
docs: update setup guide
```

### Project Structure

```
RepoMind/
├── frontend/          # Next.js application
│   ├── app/          # Pages (App Router)
│   ├── components/   # Reusable components
│   └── lib/          # Utilities
├── backend/          # Express API
│   └── src/
│       ├── routes/   # API endpoints
│       ├── services/ # Business logic
│       └── utils/    # Helpers
└── shared/           # Shared types
```

### Adding New Features

#### Backend API Endpoint

1. Create route file in `backend/src/routes/`
2. Implement service logic in `backend/src/services/`
3. Add types to `shared/types.ts`
4. Update API documentation in `docs/API.md`
5. Test the endpoint

Example:
```typescript
// backend/src/routes/newFeature.ts
import { Router } from 'express';

const router = Router();

router.post('/endpoint', async (req, res) => {
  // Implementation
});

export default router;
```

#### Frontend Component

1. Create component in `frontend/components/`
2. Use TypeScript and proper typing
3. Follow existing component patterns
4. Add to relevant page

Example:
```typescript
// frontend/components/NewComponent.tsx
'use client';

interface NewComponentProps {
  data: string;
}

export default function NewComponent({ data }: NewComponentProps) {
  return <div>{data}</div>;
}
```

### Testing

Before submitting:

1. **Test locally**: Run both servers and test all features
2. **Check TypeScript**: `npm run type-check` (if available)
3. **Test edge cases**: Invalid inputs, errors, loading states
4. **Cross-browser**: Test in Chrome, Firefox, Safari

### Documentation

Update documentation when:
- Adding new features
- Changing API endpoints
- Modifying configuration
- Updating dependencies

Files to update:
- `README.md` - Overview and features
- `docs/API.md` - API endpoints
- `SETUP_GUIDE.md` - Setup instructions
- `ARCHITECTURE.md` - Technical details

## 🏗️ Architecture Overview

### Backend (Express + TypeScript)

- **Routes**: Handle HTTP requests
- **Services**: Business logic and external API calls
- **Utils**: Helper functions and utilities

### Frontend (Next.js + React)

- **App Router**: File-based routing
- **Components**: Reusable UI components
- **API Client**: Axios-based API communication

### AI Integration

- **OpenRouter**: AI model provider
- **Models**: Llama 3.1 8B (free tier)
- **Services**: `bobService.ts` handles all AI calls

## 🔧 Development Setup

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed setup instructions.

Quick start:
```bash
npm install
cp .env.example .env
# Add your OpenRouter API key to .env
npm run dev
```

## 📋 Pull Request Checklist

Before submitting your PR, ensure:

- [ ] Code follows project style guidelines
- [ ] All tests pass locally
- [ ] TypeScript compiles without errors
- [ ] No console errors in browser
- [ ] Documentation updated (if needed)
- [ ] Commit messages follow conventions
- [ ] PR description explains changes
- [ ] Screenshots included (for UI changes)

## 🎯 Priority Areas

We're especially interested in contributions for:

1. **Performance Optimization**
   - Faster repository analysis
   - Caching strategies
   - Lazy loading

2. **Additional AI Features**
   - Code refactoring suggestions
   - Architecture diagrams
   - Dependency analysis

3. **UI/UX Improvements**
   - Better loading states
   - Improved error messages
   - Accessibility enhancements

4. **Testing**
   - Unit tests
   - Integration tests
   - E2E tests

5. **Documentation**
   - Video tutorials
   - More examples
   - Troubleshooting guides

## 🐛 Known Issues

Check [GitHub Issues](https://github.com/your-repo/issues) for current known issues and planned features.

## 💬 Communication

- **Issues**: For bugs and feature requests
- **Discussions**: For questions and ideas
- **Pull Requests**: For code contributions

## 📜 License

By contributing, you agree that your contributions will be licensed under the same license as the project.

## 🙏 Thank You!

Every contribution, no matter how small, helps make RepoMind better. We appreciate your time and effort!

---

**Questions?** Feel free to open an issue or reach out to the maintainers.

Happy coding! 🚀