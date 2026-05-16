import { Router, Request, Response } from 'express';
import bobService from '../services/bobService';
import githubService from '../services/githubService';
import fileParser from '../services/fileParser';
import logger from '../utils/logger';
import path from 'path';

const router = Router();

/**
 * POST /api/tests/generate
 * Generate unit tests for a file or function
 */
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const { repositoryId, filePath, functionName, framework = 'jest' } = req.body;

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

    logger.info(`Generating tests for file: ${filePath} in repository: ${repositoryId}`);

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
    const language = metadata.extension.replace('.', '') || 'javascript';

    // Extract specific function if functionName provided
    let codeToTest = content;
    if (functionName) {
      // Simple function extraction (can be improved)
      const functionRegex = new RegExp(
        `(function\\s+${functionName}|const\\s+${functionName}\\s*=|${functionName}\\s*:\\s*function|${functionName}\\s*\\([^)]*\\)\\s*{)[\\s\\S]*?\\n}`,
        'i'
      );
      const match = content.match(functionRegex);
      if (match) {
        codeToTest = match[0];
      }
    }

    // Generate tests using Bob
    const testResult = await bobService.generateTests(filePath, codeToTest, language, framework);

    res.json({
      success: true,
      data: {
        tests: testResult.tests,
        code: testResult.code,
        framework,
        filePath,
        functionName: functionName || 'entire file',
        language,
      },
    });
  } catch (error: any) {
    logger.error('Error generating tests', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate tests',
    });
  }
});

/**
 * POST /api/tests/batch
 * Generate tests for multiple files
 */
router.post('/batch', async (req: Request, res: Response) => {
  try {
    const { repositoryId, files, framework = 'jest' } = req.body;

    if (!repositoryId || !files || !Array.isArray(files)) {
      res.status(400).json({
        success: false,
        error: 'Repository ID and files array are required',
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

    logger.info(`Generating tests for ${files.length} files in repository: ${repositoryId}`);

    const localPath = githubService.getLocalPath(repositoryId);
    const results = [];

    for (const filePath of files.slice(0, 5)) { // Limit to 5 files
      try {
        const fullFilePath = path.join(localPath, filePath);

        // Security check
        if (!fullFilePath.startsWith(localPath)) {
          continue;
        }

        const content = await fileParser.readFile(fullFilePath);
        const metadata = await fileParser.getFileMetadata(fullFilePath);
        const language = metadata.extension.replace('.', '') || 'javascript';

        const testResult = await bobService.generateTests(filePath, content, language, framework);

        results.push({
          filePath,
          tests: testResult.tests,
          code: testResult.code,
          testCount: testResult.tests.length,
          language,
        });
      } catch (error: any) {
        logger.warn(`Failed to generate tests for ${filePath}`, error);
        results.push({
          filePath,
          error: error.message,
          testCount: 0,
        });
      }
    }

    res.json({
      success: true,
      data: {
        results,
        framework,
        totalTests: results.reduce((sum, r) => sum + (r.testCount || 0), 0),
      },
    });
  } catch (error: any) {
    logger.error('Error generating batch tests', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate batch tests',
    });
  }
});

export default router;

// Made with Bob
