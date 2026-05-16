import { Router, Request, Response } from 'express';
import bobService from '../services/bobService';
import githubService from '../services/githubService';
import fileParser from '../services/fileParser';
import logger from '../utils/logger';
import path from 'path';

const router = Router();

/**
 * POST /api/documentation/readme
 * Generate README.md
 */
router.post('/readme', async (req: Request, res: Response) => {
  try {
    const { repositoryId } = req.body;

    if (!repositoryId) {
      res.status(400).json({
        success: false,
        error: 'Repository ID is required',
      });
      return;
    }

    const exists = await githubService.repositoryExists(repositoryId);
    if (!exists) {
      res.status(404).json({
        success: false,
        error: 'Repository not found',
      });
      return;
    }

    logger.info(`Generating README for repository: ${repositoryId}`);

    const localPath = githubService.getLocalPath(repositoryId);
    
    // Get repository info
    const stats = await fileParser.calculateStats(localPath);
    const languages = fileParser.detectLanguages(stats.filesByExtension);
    
    // Try to find package.json for project name and description
    let projectName = repositoryId.split('_')[1] || 'Project';
    let description = 'A software project';
    let frameworks: string[] = [];

    try {
      const packageJsonFiles = await fileParser.findFiles(localPath, 'package.json');
      if (packageJsonFiles.length > 0) {
        const packageJsonPath = path.join(localPath, packageJsonFiles[0]);
        const content = await fileParser.readFile(packageJsonPath);
        const packageJson = JSON.parse(content);
        projectName = packageJson.name || projectName;
        description = packageJson.description || description;
        
        // Extract frameworks from dependencies
        const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
        if (deps['react']) frameworks.push('React');
        if (deps['next']) frameworks.push('Next.js');
        if (deps['express']) frameworks.push('Express');
        if (deps['vue']) frameworks.push('Vue.js');
      }
    } catch (error) {
      logger.warn('Could not read package.json', error);
    }

    // Generate README using Bob
    const readme = await bobService.generateDocumentation('readme', {
      name: projectName,
      description,
      languages,
      frameworks
    });

    res.json({
      success: true,
      data: {
        content: readme,
        format: 'markdown',
        sections: ['description', 'features', 'installation', 'usage', 'contributing', 'license'],
      },
    });
  } catch (error: any) {
    logger.error('Error generating README', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate README',
    });
  }
});

/**
 * POST /api/documentation/api
 * Generate API documentation
 */
router.post('/api', async (req: Request, res: Response) => {
  try {
    const { repositoryId } = req.body;

    if (!repositoryId) {
      res.status(400).json({
        success: false,
        error: 'Repository ID is required',
      });
      return;
    }

    const exists = await githubService.repositoryExists(repositoryId);
    if (!exists) {
      res.status(404).json({
        success: false,
        error: 'Repository not found',
      });
      return;
    }

    logger.info(`Generating API documentation for repository: ${repositoryId}`);

    const localPath = githubService.getLocalPath(repositoryId);
    
    // Find route files
    const routeFiles = await fileParser.findFiles(localPath, /route|controller|api/i);
    const endpoints: Array<{ method: string; path: string; code: string }> = [];

    // Read first few route files
    for (const file of routeFiles.slice(0, 5)) {
      try {
        const fullPath = path.join(localPath, file);
        const content = await fileParser.readFile(fullPath);
        
        // Simple extraction of HTTP methods
        const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
        for (const method of methods) {
          const regex = new RegExp(`${method.toLowerCase()}\\(['"]([^'"]+)['"]`, 'g');
          let match;
          while ((match = regex.exec(content)) !== null) {
            endpoints.push({
              method,
              path: match[1],
              code: content.slice(Math.max(0, match.index - 100), match.index + 200),
            });
          }
        }
      } catch (error) {
        logger.warn(`Could not read route file: ${file}`, error);
      }
    }

    // Generate API docs using Bob
    const apiDocs = await bobService.generateDocumentation('api', {
      name: repositoryId,
      description: 'API Documentation',
      languages: {},
      frameworks: []
    });

    res.json({
      success: true,
      data: {
        content: apiDocs,
        format: 'markdown',
        endpoints: endpoints.map(e => ({ method: e.method, path: e.path })),
      },
    });
  } catch (error: any) {
    logger.error('Error generating API documentation', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate API documentation',
    });
  }
});

/**
 * POST /api/documentation/setup
 * Generate setup guide
 */
router.post('/setup', async (req: Request, res: Response) => {
  try {
    const { repositoryId } = req.body;

    if (!repositoryId) {
      res.status(400).json({
        success: false,
        error: 'Repository ID is required',
      });
      return;
    }

    const exists = await githubService.repositoryExists(repositoryId);
    if (!exists) {
      res.status(404).json({
        success: false,
        error: 'Repository not found',
      });
      return;
    }

    logger.info(`Generating setup guide for repository: ${repositoryId}`);

    const localPath = githubService.getLocalPath(repositoryId);
    
    // Detect prerequisites
    const prerequisites: string[] = [];
    const steps: Array<{ step: number; title: string; command: string }> = [];
    const envVars: Array<{ name: string; description: string; required: boolean; example: string }> = [];

    // Check for Node.js project
    const packageJsonFiles = await fileParser.findFiles(localPath, 'package.json');
    if (packageJsonFiles.length > 0) {
      prerequisites.push('Node.js 18+', 'npm or yarn');
      steps.push(
        { step: 1, title: 'Clone the repository', command: 'git clone <repository-url>' },
        { step: 2, title: 'Install dependencies', command: 'npm install' },
        { step: 3, title: 'Start development server', command: 'npm run dev' }
      );
    }

    // Check for Python project
    const requirementsFiles = await fileParser.findFiles(localPath, 'requirements.txt');
    if (requirementsFiles.length > 0) {
      prerequisites.push('Python 3.8+', 'pip');
      steps.push(
        { step: 1, title: 'Clone the repository', command: 'git clone <repository-url>' },
        { step: 2, title: 'Create virtual environment', command: 'python -m venv venv' },
        { step: 3, title: 'Activate virtual environment', command: 'source venv/bin/activate' },
        { step: 4, title: 'Install dependencies', command: 'pip install -r requirements.txt' }
      );
    }

    // Check for .env.example
    const envExampleFiles = await fileParser.findFiles(localPath, '.env.example');
    if (envExampleFiles.length > 0) {
      try {
        const envPath = path.join(localPath, envExampleFiles[0]);
        const content = await fileParser.readFile(envPath);
        const lines = content.split('\n');
        
        for (const line of lines) {
          if (line.trim() && !line.startsWith('#')) {
            const [name, value] = line.split('=');
            if (name) {
              envVars.push({
                name: name.trim(),
                description: `Configuration for ${name.trim()}`,
                required: true,
                example: value?.trim() || 'your_value_here',
              });
            }
          }
        }
      } catch (error) {
        logger.warn('Could not read .env.example', error);
      }
    }

    // Generate setup guide content
    let setupGuide = '# Setup Guide\n\n';
    setupGuide += '## Prerequisites\n\n';
    prerequisites.forEach(p => setupGuide += `- ${p}\n`);
    setupGuide += '\n## Installation Steps\n\n';
    steps.forEach(s => setupGuide += `### ${s.step}. ${s.title}\n\`\`\`bash\n${s.command}\n\`\`\`\n\n`);
    
    if (envVars.length > 0) {
      setupGuide += '## Environment Variables\n\n';
      setupGuide += 'Create a `.env` file in the root directory:\n\n';
      envVars.forEach(v => setupGuide += `- **${v.name}**: ${v.description}\n`);
    }

    res.json({
      success: true,
      data: {
        content: setupGuide,
        prerequisites,
        steps,
        environmentVariables: envVars,
      },
    });
  } catch (error: any) {
    logger.error('Error generating setup guide', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate setup guide',
    });
  }
});

/**
 * POST /api/documentation/contributing
 * Generate contributing guide
 */
router.post('/contributing', async (req: Request, res: Response) => {
  try {
    const { repositoryId } = req.body;

    if (!repositoryId) {
      res.status(400).json({
        success: false,
        error: 'Repository ID is required',
      });
      return;
    }

    const exists = await githubService.repositoryExists(repositoryId);
    if (!exists) {
      res.status(404).json({
        success: false,
        error: 'Repository not found',
      });
      return;
    }

    logger.info(`Generating contributing guide for repository: ${repositoryId}`);

    // Generate standard contributing guide
    const contributingGuide = `# Contributing Guide

## Welcome Contributors!

Thank you for your interest in contributing to this project! This guide will help you get started.

## Getting Started

1. Fork the repository
2. Clone your fork: \`git clone <your-fork-url>\`
3. Create a new branch: \`git checkout -b feature/your-feature-name\`
4. Make your changes
5. Test your changes thoroughly
6. Commit your changes: \`git commit -m "Add: your feature description"\`
7. Push to your fork: \`git push origin feature/your-feature-name\`
8. Open a Pull Request

## Code Style

- Follow the existing code style in the project
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions small and focused

## Commit Messages

Use conventional commit format:
- \`feat:\` for new features
- \`fix:\` for bug fixes
- \`docs:\` for documentation changes
- \`style:\` for formatting changes
- \`refactor:\` for code refactoring
- \`test:\` for adding tests
- \`chore:\` for maintenance tasks

## Pull Request Guidelines

- Provide a clear description of the changes
- Reference any related issues
- Ensure all tests pass
- Update documentation if needed
- Keep PRs focused on a single feature or fix

## Code Review Process

1. Maintainers will review your PR
2. Address any feedback or requested changes
3. Once approved, your PR will be merged

## Questions?

Feel free to open an issue for any questions or concerns.

Thank you for contributing! 🎉
`;

    res.json({
      success: true,
      data: {
        content: contributingGuide,
        format: 'markdown',
      },
    });
  } catch (error: any) {
    logger.error('Error generating contributing guide', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate contributing guide',
    });
  }
});

export default router;

// Made with Bob
