import { Router, Request, Response } from 'express';
import bobService from '../services/bobService';
import fileParser from '../services/fileParser';
import githubService from '../services/githubService';
import logger from '../utils/logger';
import path from 'path';

const router = Router();

/**
 * POST /api/analysis/explain
 * Explain a file's purpose and logic
 */
router.post('/explain', async (req: Request, res: Response) => {
  try {
    const { repositoryId, filePath, includeImprovements = true } = req.body;

    // Validate input
    if (!repositoryId || !filePath) {
      res.status(400).json({
        success: false,
        error: 'Repository ID and file path are required',
      });
      return;
    }

    // Check if repository exists
    const exists = await githubService.repositoryExists(repositoryId);
    if (!exists) {
      res.status(404).json({
        success: false,
        error: 'Repository not found',
      });
      return;
    }

    logger.info(`Explaining file: ${filePath} in repository: ${repositoryId}`);

    // Get local repository path
    const localPath = githubService.getLocalPath(repositoryId);
    const fullFilePath = path.join(localPath, filePath);

    // Security check
    if (!fullFilePath.startsWith(localPath)) {
      res.status(403).json({
        success: false,
        error: 'Access denied',
      });
      return;
    }

    // Read file content
    const content = await fileParser.readFile(fullFilePath);
    const metadata = await fileParser.getFileMetadata(fullFilePath);
    const lineCount = await fileParser.countLines(fullFilePath);

    // Get language from extension
    const language = metadata.extension.replace('.', '') || 'text';

    // Get AI explanation from Bob
    const explanation = await bobService.explainFile(filePath, content, language);

    // Calculate complexity
    const complexity = {
      cyclomaticComplexity: Math.min(Math.floor(lineCount.code / 10), 20),
      linesOfCode: lineCount.code,
      rating: lineCount.code < 50 ? 'low' : lineCount.code < 200 ? 'medium' : 'high',
    };

    res.json({
      success: true,
      data: {
        filePath,
        language,
        explanation: {
          purpose: explanation.purpose,
          logic: explanation.logic,
          improvements: includeImprovements ? explanation.improvements : [],
        },
        complexity,
        metadata: {
          size: metadata.size,
          lines: lineCount,
        },
      },
    });
  } catch (error: any) {
    logger.error('Error explaining file', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to explain file',
    });
  }
});

/**
 * POST /api/analysis/improve
 * Get improvement suggestions for a file
 */
router.post('/improve', async (req: Request, res: Response) => {
  try {
    const { repositoryId, filePath, code } = req.body;

    // Validate input
    if (!repositoryId || (!filePath && !code)) {
      res.status(400).json({
        success: false,
        error: 'Repository ID and either file path or code are required',
      });
      return;
    }

    let fileContent = code;
    let language = 'text';

    // If filePath provided, read from file
    if (filePath) {
      const exists = await githubService.repositoryExists(repositoryId);
      if (!exists) {
        res.status(404).json({
          success: false,
          error: 'Repository not found',
        });
        return;
      }

      const localPath = githubService.getLocalPath(repositoryId);
      const fullFilePath = path.join(localPath, filePath);

      // Security check
      if (!fullFilePath.startsWith(localPath)) {
        res.status(403).json({
          success: false,
          error: 'Access denied',
        });
        return;
      }

      fileContent = await fileParser.readFile(fullFilePath);
      const metadata = await fileParser.getFileMetadata(fullFilePath);
      language = metadata.extension.replace('.', '') || 'text';
    }

    logger.info(`Analyzing improvements for file in repository: ${repositoryId}`);

    // Get AI explanation which includes improvements
    const explanation = await bobService.explainFile(
      filePath || 'code-snippet',
      fileContent,
      language
    );

    res.json({
      success: true,
      data: {
        improvements: explanation.improvements,
        suggestions: explanation.improvements.map((imp, idx) => ({
          id: idx + 1,
          type: 'improvement',
          description: imp,
          priority: idx < 2 ? 'high' : 'medium',
        })),
      },
    });
  } catch (error: any) {
    logger.error('Error analyzing improvements', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to analyze improvements',
    });
  }
});

/**
 * POST /api/analysis/complexity
 * Analyze code complexity
 */
router.post('/complexity', async (req: Request, res: Response) => {
  try {
    const { repositoryId, filePath } = req.body;

    if (!repositoryId || !filePath) {
      res.status(400).json({
        success: false,
        error: 'Repository ID and file path are required',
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

    const localPath = githubService.getLocalPath(repositoryId);
    const fullFilePath = path.join(localPath, filePath);

    // Security check
    if (!fullFilePath.startsWith(localPath)) {
      res.status(403).json({
        success: false,
        error: 'Access denied',
      });
      return;
    }

    const lineCount = await fileParser.countLines(fullFilePath);
    const metadata = await fileParser.getFileMetadata(fullFilePath);

    // Simple complexity calculation
    const cyclomaticComplexity = Math.min(Math.floor(lineCount.code / 10), 20);
    const maintainabilityIndex = Math.max(0, 100 - cyclomaticComplexity * 5);

    res.json({
      success: true,
      data: {
        filePath,
        complexity: {
          cyclomaticComplexity,
          linesOfCode: lineCount.code,
          commentRatio: (lineCount.comments / lineCount.total) * 100,
          maintainabilityIndex,
          rating: cyclomaticComplexity < 5 ? 'low' : cyclomaticComplexity < 10 ? 'medium' : 'high',
        },
        lines: lineCount,
        size: metadata.size,
      },
    });
  } catch (error: any) {
    logger.error('Error analyzing complexity', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to analyze complexity',
    });
  }
});

export default router;

// Made with Bob
