import { Router, Request, Response } from 'express';
import bobService from '../services/bobService';
import githubService from '../services/githubService';
import fileParser from '../services/fileParser';
import logger from '../utils/logger';
import path from 'path';

const router = Router();

// In-memory storage for risk reports
const riskReports = new Map<string, any>();

/**
 * POST /api/risks/analyze
 * Analyze code for risks and issues
 */
router.post('/analyze', async (req: Request, res: Response) => {
  try {
    const { repositoryId, scope = 'full', filePath } = req.body;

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

    logger.info(`Analyzing risks for repository: ${repositoryId}, scope: ${scope}`);

    const localPath = githubService.getLocalPath(repositoryId);
    const risks: any[] = [];

    if (scope === 'file' && filePath) {
      // Analyze single file
      const fullFilePath = path.join(localPath, filePath);

      // Security check
      if (!fullFilePath.startsWith(localPath)) {
        res.status(403).json({
          success: false,
          error: 'Access denied',
        });
        return;
      }

      // Read file for analysis
      await fileParser.readFile(fullFilePath);
      await fileParser.getFileMetadata(fullFilePath);

      const repoInfo = { name: repositoryId, languages: {}, frameworks: [] };
      const fileRisks = await bobService.analyzeRisks(repoInfo, [filePath]);
      risks.push(...fileRisks);
    } else {
      // Analyze multiple files (full repository scan)
      const codeFiles = await fileParser.findFiles(localPath, /\.(js|ts|jsx|tsx|py|java|go|rs)$/);
      
      // Limit to first 10 files for demo
      for (const file of codeFiles.slice(0, 10)) {
        try {
          const fullFilePath = path.join(localPath, file);
          // Read file for analysis
          await fileParser.readFile(fullFilePath);
          await fileParser.getFileMetadata(fullFilePath);

          const repoInfo = { name: repositoryId, languages: {}, frameworks: [] };
          const fileRisks = await bobService.analyzeRisks(repoInfo, codeFiles.slice(0, 10));
          risks.push(...fileRisks);
          break; // Only call once for all files
        } catch (error: any) {
          logger.warn(`Failed to analyze file: ${file}`, error);
        }
      }
    }

    // Add IDs and categorize risks
    const categorizedRisks = risks.map((risk, idx) => ({
      id: `risk_${repositoryId}_${idx}`,
      type: risk.type || 'code_quality',
      category: risk.type || 'general',
      severity: risk.severity || 'medium',
      file: risk.file,
      line: risk.line,
      description: risk.description,
      suggestion: risk.suggestion,
      impact: risk.impact,
    }));

    // Calculate summary
    const summary = {
      total: categorizedRisks.length,
      critical: categorizedRisks.filter(r => r.severity === 'critical').length,
      high: categorizedRisks.filter(r => r.severity === 'high').length,
      medium: categorizedRisks.filter(r => r.severity === 'medium').length,
      low: categorizedRisks.filter(r => r.severity === 'low').length,
    };

    const categories = {
      security: categorizedRisks.filter(r => r.type === 'security').length,
      code_quality: categorizedRisks.filter(r => r.type === 'code_quality').length,
      performance: categorizedRisks.filter(r => r.type === 'performance').length,
      maintainability: categorizedRisks.filter(r => r.type === 'maintainability').length,
    };

    // Store report
    const reportId = `report_${repositoryId}_${Date.now()}`;
    const report = {
      id: reportId,
      repositoryId,
      risks: categorizedRisks,
      summary,
      categories,
      generatedAt: new Date().toISOString(),
      scope,
    };

    riskReports.set(reportId, report);

    res.json({
      success: true,
      data: {
        reportId,
        risks: categorizedRisks,
        summary,
        categories,
      },
    });
  } catch (error: any) {
    logger.error('Error analyzing risks', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to analyze risks',
    });
  }
});

/**
 * GET /api/risks/:id/report
 * Get detailed risk report
 */
router.get('/:id/report', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const report = riskReports.get(id);
    if (!report) {
      res.status(404).json({
        success: false,
        error: 'Risk report not found',
      });
      return;
    }

    // Calculate scores
    const criticalCount = report.summary.critical;
    const highCount = report.summary.high;

    const securityScore = Math.max(0, 100 - (criticalCount * 20 + highCount * 10));
    const qualityScore = Math.max(0, 100 - (report.categories.code_quality * 5));
    const performanceScore = Math.max(0, 100 - (report.categories.performance * 10));
    const maintainabilityScore = Math.max(0, 100 - (report.categories.maintainability * 5));
    const overallScore = Math.round((securityScore + qualityScore + performanceScore + maintainabilityScore) / 4);

    // Generate recommendations
    const recommendations: string[] = [];
    if (criticalCount > 0) {
      recommendations.push('Address critical security vulnerabilities immediately');
    }
    if (report.categories.code_quality > 5) {
      recommendations.push('Refactor code to reduce duplication and complexity');
    }
    if (report.categories.performance > 3) {
      recommendations.push('Optimize performance-critical sections');
    }
    if (report.categories.maintainability > 5) {
      recommendations.push('Improve code maintainability with better structure');
    }
    if (recommendations.length === 0) {
      recommendations.push('Code quality is good! Keep up the good work.');
    }

    res.json({
      success: true,
      data: {
        ...report,
        score: {
          overall: overallScore,
          security: securityScore,
          quality: qualityScore,
          performance: performanceScore,
          maintainability: maintainabilityScore,
        },
        recommendations,
      },
    });
  } catch (error: any) {
    logger.error('Error fetching risk report', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch risk report',
    });
  }
});

/**
 * GET /api/risks/reports
 * List all risk reports
 */
router.get('/reports', (_req: Request, res: Response) => {
  try {
    const reports = Array.from(riskReports.values()).map(report => ({
      id: report.id,
      repositoryId: report.repositoryId,
      summary: report.summary,
      generatedAt: report.generatedAt,
      scope: report.scope,
    }));

    res.json({
      success: true,
      data: reports,
    });
  } catch (error: any) {
    logger.error('Error listing risk reports', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to list risk reports',
    });
  }
});

export default router;

// Made with Bob
