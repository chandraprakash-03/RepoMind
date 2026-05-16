import { Router, Request, Response } from 'express';
import githubService from '../services/githubService';
import repoAnalyzer from '../services/repoAnalyzer';
import fileParser from '../services/fileParser';
import logger from '../utils/logger';
import path from 'path';

const router = Router();

// In-memory storage for analyzed repositories (for demo purposes)
// In production, use a database
const repositories = new Map<string, any>();

/**
 * POST /api/repository/analyze
 * Analyze a GitHub repository
 */
router.post('/analyze', async (req: Request, res: Response) => {
  try {
    const { url, branch } = req.body;

    // Validate input
    if (!url) {
      res.status(400).json({
        success: false,
        error: 'Repository URL is required',
      });
      return;
    }

    if (!githubService.validateGitHubUrl(url)) {
      res.status(400).json({
        success: false,
        error: 'Invalid GitHub repository URL',
      });
      return;
    }

    logger.info(`Starting analysis for repository: ${url}`);

    // Parse GitHub URL
    const parsed = githubService.parseGitHubUrl(url);
    if (!parsed) {
      res.status(400).json({
        success: false,
        error: 'Could not parse GitHub URL',
      });
      return;
    }

    // Fetch repository metadata from GitHub
    const metadata = await githubService.getRepoMetadata(parsed.owner, parsed.repo);

    // Clone repository
    const { localPath, repoId } = await githubService.cloneRepository(url, branch);

    // Analyze repository
    const analysis = await repoAnalyzer.analyzeRepository(
      localPath,
      metadata.name,
      metadata.description
    );

    // Calculate complexity
    const complexity = await repoAnalyzer.calculateComplexity(localPath);

    // Detect project type
    const projectType = await repoAnalyzer.detectProjectType(localPath);

    // Store analysis result
    const result = {
      id: repoId,
      url: metadata.htmlUrl,
      name: metadata.name,
      owner: metadata.owner,
      description: metadata.description,
      language: metadata.language,
      frameworks: analysis.frameworks,
      languages: analysis.languages,
      structure: analysis.structure,
      summary: analysis.summary,
      stats: {
        ...analysis.stats,
        complexity,
        projectType,
      },
      metadata: {
        stars: metadata.stars,
        forks: metadata.forks,
        defaultBranch: metadata.defaultBranch,
      },
      analyzedAt: new Date().toISOString(),
    };

    repositories.set(repoId, result);

    logger.info(`Successfully analyzed repository: ${repoId}`);

    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    logger.error('Error analyzing repository', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to analyze repository',
    });
  }
});

/**
 * GET /api/repository/:id
 * Get repository details
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    logger.info(`Fetching repository: ${id}`);

    const repo = repositories.get(id);
    if (!repo) {
      logger.warn(`Repository not found in memory: ${id}`);
      return res.status(404).json({
        success: false,
        error: 'Repository not found',
      });
    }

    res.json({
      success: true,
      data: repo,
    });
  } catch (error: any) {
    logger.error('Error fetching repository', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch repository',
    });
  }
});

/**
 * GET /api/repository/:id/structure
 * Get repository file structure
 */
router.get('/:id/structure', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const repo = repositories.get(id);
    if (!repo) {
      return res.status(404).json({
        success: false,
        error: 'Repository not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: repo.id,
        structure: repo.structure,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching repository structure', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch repository structure',
    });
  }
});

/**
 * GET /api/repository/:id/summary
 * Get repository summary
 */
router.get('/:id/summary', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const repo = repositories.get(id);
    if (!repo) {
      return res.status(404).json({
        success: false,
        error: 'Repository not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: repo.id,
        name: repo.name,
        description: repo.description,
        summary: repo.summary,
        frameworks: repo.frameworks,
        languages: repo.languages,
        stats: repo.stats,
        metadata: repo.metadata,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching repository summary', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch repository summary',
    });
  }
});

/**
 * GET /api/repository/:id/file
 * Get file content
 */
router.get('/:id/file', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { filePath } = req.query;

    if (!filePath || typeof filePath !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'File path is required',
      });
    }

    const repo = repositories.get(id);
    if (!repo) {
      return res.status(404).json({
        success: false,
        error: 'Repository not found',
      });
    }

    // Get local repository path
    const localPath = githubService.getLocalPath(id);
    const fullFilePath = path.join(localPath, filePath);

    // Security check: ensure file is within repository
    if (!fullFilePath.startsWith(localPath)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
      });
    }

    // Check if file is text-based
    const isText = await fileParser.isTextFile(fullFilePath);
    if (!isText) {
      return res.status(400).json({
        success: false,
        error: 'File is not a text file',
      });
    }

    // Read file content
    const content = await fileParser.readFile(fullFilePath);
    const metadata = await fileParser.getFileMetadata(fullFilePath);
    const lineCount = await fileParser.countLines(fullFilePath);

    res.json({
      success: true,
      data: {
        path: filePath,
        content,
        language: metadata.extension.replace('.', ''),
        size: metadata.size,
        lines: lineCount,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching file content', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch file content',
    });
  }
});

/**
 * DELETE /api/repository/:id
 * Delete a repository from temp storage
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const repo = repositories.get(id);
    if (!repo) {
      return res.status(404).json({
        success: false,
        error: 'Repository not found',
      });
    }

    // Delete from file system
    await githubService.deleteRepository(id);

    // Delete from memory
    repositories.delete(id);

    logger.info(`Deleted repository: ${id}`);

    res.json({
      success: true,
      message: 'Repository deleted successfully',
    });
  } catch (error: any) {
    logger.error('Error deleting repository', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete repository',
    });
  }
});

/**
 * GET /api/repository/list
 * List all analyzed repositories
 */
router.get('/list', (_req: Request, res: Response) => {
  try {
    const repoList = Array.from(repositories.values()).map(repo => ({
      id: repo.id,
      name: repo.name,
      owner: repo.owner,
      description: repo.description,
      language: repo.language,
      frameworks: repo.frameworks,
      analyzedAt: repo.analyzedAt,
    }));

    res.json({
      success: true,
      data: repoList,
    });
  } catch (error: any) {
    logger.error('Error listing repositories', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to list repositories',
    });
  }
});

export default router;

// Made with Bob
