import { Router, Request, Response } from 'express';
import {
  sampleRepository,
  sampleExplanation,
  sampleDocumentation,
  sampleTests,
  sampleRisks,
} from '../data/sampleRepository';
import logger from '../utils/logger';

const router = Router();

/**
 * GET /api/demo/repository
 * Get sample repository data for demo purposes
 */
router.get('/repository', (_req: Request, res: Response) => {
  logger.info('Serving demo repository data');
  
  res.json({
    success: true,
    data: sampleRepository,
    message: 'Demo data - not from actual repository',
  });
});

/**
 * GET /api/demo/explanation
 * Get sample file explanation
 */
router.get('/explanation', (_req: Request, res: Response) => {
  logger.info('Serving demo explanation data');
  
  res.json({
    success: true,
    data: sampleExplanation,
    message: 'Demo data - not from actual analysis',
  });
});

/**
 * GET /api/demo/documentation
 * Get sample documentation
 */
router.get('/documentation', (_req: Request, res: Response) => {
  logger.info('Serving demo documentation data');
  
  res.json({
    success: true,
    data: sampleDocumentation,
    message: 'Demo data - not from actual generation',
  });
});

/**
 * GET /api/demo/tests
 * Get sample test suite
 */
router.get('/tests', (_req: Request, res: Response) => {
  logger.info('Serving demo tests data');
  
  res.json({
    success: true,
    data: sampleTests,
    message: 'Demo data - not from actual generation',
  });
});

/**
 * GET /api/demo/risks
 * Get sample risk report
 */
router.get('/risks', (_req: Request, res: Response) => {
  logger.info('Serving demo risks data');
  
  res.json({
    success: true,
    data: sampleRisks,
    message: 'Demo data - not from actual analysis',
  });
});

/**
 * GET /api/demo/all
 * Get all demo data at once
 */
router.get('/all', (_req: Request, res: Response) => {
  logger.info('Serving all demo data');
  
  res.json({
    success: true,
    data: {
      repository: sampleRepository,
      explanation: sampleExplanation,
      documentation: sampleDocumentation,
      tests: sampleTests,
      risks: sampleRisks,
    },
    message: 'Complete demo dataset',
  });
});

export default router;

// Made with Bob
