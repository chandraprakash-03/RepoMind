import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from root .env file
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

interface Config {
  port: number;
  nodeEnv: string;
  openrouterApiKey: string;
  openrouterApiUrl: string;
  githubToken?: string;
  tempDir: string;
}

const config: Config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  openrouterApiKey: process.env.OPENROUTER_API_KEY || '',
  openrouterApiUrl: process.env.OPENROUTER_API_URL || 'https://openrouter.ai/api/v1',
  githubToken: process.env.GITHUB_TOKEN,
  tempDir: process.env.TEMP_DIR || './backend/temp',
};

// Validate required environment variables
if (!config.openrouterApiKey) {
  console.warn('WARNING: OPENROUTER_API_KEY is not set. AI features will not work.');
}

export default config;

// Made with Bob
