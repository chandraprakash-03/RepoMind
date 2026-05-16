import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import config from './config';
import logger from './utils/logger';

const app: Application = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req: Request, _res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// Test endpoint for OpenRouter AI
app.post('/api/test/ai', async (_req: Request, res: Response) => {
  try {
    res.json({
      success: true,
      message: 'OpenRouter AI is configured',
      configured: !!config.openrouterApiKey,
    });
  } catch (error: any) {
    logger.error('AI test endpoint error', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// API Routes
import repositoryRoutes from './routes/repository';
import analysisRoutes from './routes/analysis';
import documentationRoutes from './routes/documentation';
import testsRoutes from './routes/tests';
import risksRoutes from './routes/risks';
import demoRoutes from './routes/demo';

app.use('/api/repository', repositoryRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/documentation', documentationRoutes);
app.use('/api/tests', testsRoutes);
app.use('/api/risks', risksRoutes);
app.use('/api/demo', demoRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`,
  });
});

// Error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error', err);
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: config.nodeEnv === 'development' ? err.message : 'An error occurred',
  });
});

// Start server
const PORT = config.port;

app.listen(PORT, () => {
  logger.info(`🚀 RepoMind backend server running on port ${PORT}`);
  logger.info(`📍 Environment: ${config.nodeEnv}`);
  logger.info(`🔗 Health check: http://localhost:${PORT}/api/health`);
  logger.info(`🤖 OpenRouter AI configured: ${config.openrouterApiKey ? 'Yes' : 'No'}`);
});

export default app;

// Made with Bob
