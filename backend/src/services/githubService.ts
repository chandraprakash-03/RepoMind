import simpleGit, { SimpleGit } from 'simple-git';
import axios from 'axios';
import path from 'path';
import fs from 'fs/promises';
import config from '../config';
import logger from '../utils/logger';

interface GitHubRepoInfo {
  name: string;
  owner: string;
  description: string;
  defaultBranch: string;
  stars: number;
  forks: number;
  language: string;
  htmlUrl: string;
}

class GitHubService {
  private git: SimpleGit;
  private tempDir: string;

  constructor() {
    this.git = simpleGit();
    this.tempDir = path.resolve(config.tempDir);
  }

  /**
   * Validate if a URL is a valid GitHub repository URL
   */
  validateGitHubUrl(url: string): boolean {
    const githubUrlPattern = /^https?:\/\/(www\.)?github\.com\/[\w-]+\/[\w.-]+\/?$/;
    return githubUrlPattern.test(url.replace(/\.git$/, ''));
  }

  /**
   * Extract owner and repo name from GitHub URL
   */
  parseGitHubUrl(url: string): { owner: string; repo: string } | null {
    try {
      const cleanUrl = url.replace(/\.git$/, '').replace(/\/$/, '');
      const match = cleanUrl.match(/github\.com\/([\w-]+)\/([\w.-]+)/);
      
      if (match) {
        return {
          owner: match[1],
          repo: match[2],
        };
      }
      return null;
    } catch (error) {
      logger.error('Error parsing GitHub URL', error);
      return null;
    }
  }

  /**
   * Fetch repository metadata from GitHub API
   */
  async getRepoMetadata(owner: string, repo: string): Promise<GitHubRepoInfo> {
    try {
      const headers: any = {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'RepoMind',
      };

      // Add GitHub token if available for higher rate limits
      if (config.githubToken) {
        headers['Authorization'] = `token ${config.githubToken}`;
      }

      const response = await axios.get(
        `https://api.github.com/repos/${owner}/${repo}`,
        { headers }
      );

      const data = response.data;

      return {
        name: data.name,
        owner: data.owner.login,
        description: data.description || '',
        defaultBranch: data.default_branch,
        stars: data.stargazers_count,
        forks: data.forks_count,
        language: data.language || 'Unknown',
        htmlUrl: data.html_url,
      };
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Repository not found');
      } else if (error.response?.status === 403) {
        throw new Error('GitHub API rate limit exceeded. Please add GITHUB_TOKEN to .env');
      }
      logger.error('Error fetching GitHub metadata', error);
      throw new Error(`Failed to fetch repository metadata: ${error.message}`);
    }
  }

  /**
   * Clone a GitHub repository to a temporary directory
   */
  async cloneRepository(
    url: string,
    branch?: string
  ): Promise<{ localPath: string; repoId: string }> {
    try {
      // Validate URL
      if (!this.validateGitHubUrl(url)) {
        throw new Error('Invalid GitHub repository URL');
      }

      // Parse URL
      const parsed = this.parseGitHubUrl(url);
      if (!parsed) {
        throw new Error('Could not parse GitHub URL');
      }

      // Generate unique repo ID
      const repoId = `${parsed.owner}_${parsed.repo}_${Date.now()}`;
      const localPath = path.join(this.tempDir, repoId);

      // Ensure temp directory exists
      await fs.mkdir(this.tempDir, { recursive: true });

      logger.info(`Cloning repository: ${url} to ${localPath}`);

      // Clone options
      const cloneOptions: string[] = ['--depth', '1']; // Shallow clone for speed
      if (branch) {
        cloneOptions.push('--branch', branch);
      }

      // Clone the repository
      await this.git.clone(url, localPath, cloneOptions);

      logger.info(`Successfully cloned repository to ${localPath}`);

      return { localPath, repoId };
    } catch (error: any) {
      logger.error('Error cloning repository', error);
      throw new Error(`Failed to clone repository: ${error.message}`);
    }
  }

  /**
   * Delete a cloned repository from temp directory
   */
  async deleteRepository(repoId: string): Promise<void> {
    try {
      const localPath = path.join(this.tempDir, repoId);
      
      // Check if directory exists
      try {
        await fs.access(localPath);
      } catch {
        logger.warn(`Repository directory not found: ${localPath}`);
        return;
      }

      // Delete directory recursively
      await fs.rm(localPath, { recursive: true, force: true });
      logger.info(`Deleted repository: ${localPath}`);
    } catch (error: any) {
      logger.error('Error deleting repository', error);
      throw new Error(`Failed to delete repository: ${error.message}`);
    }
  }

  /**
   * Clean up old repositories (older than 1 hour)
   */
  async cleanupOldRepositories(): Promise<void> {
    try {
      const files = await fs.readdir(this.tempDir);
      const now = Date.now();
      const oneHour = 60 * 60 * 1000;

      for (const file of files) {
        const filePath = path.join(this.tempDir, file);
        const stats = await fs.stat(filePath);
        
        if (stats.isDirectory() && (now - stats.mtimeMs) > oneHour) {
          await fs.rm(filePath, { recursive: true, force: true });
          logger.info(`Cleaned up old repository: ${file}`);
        }
      }
    } catch (error: any) {
      logger.error('Error cleaning up old repositories', error);
    }
  }

  /**
   * Get repository size in bytes
   */
  async getRepositorySize(localPath: string): Promise<number> {
    try {
      let totalSize = 0;

      async function calculateSize(dirPath: string): Promise<void> {
        const files = await fs.readdir(dirPath);

        for (const file of files) {
          const filePath = path.join(dirPath, file);
          const stats = await fs.stat(filePath);

          if (stats.isDirectory()) {
            // Skip .git directory
            if (file !== '.git') {
              await calculateSize(filePath);
            }
          } else {
            totalSize += stats.size;
          }
        }
      }

      await calculateSize(localPath);
      return totalSize;
    } catch (error: any) {
      logger.error('Error calculating repository size', error);
      return 0;
    }
  }

  /**
   * Check if repository exists locally
   */
  async repositoryExists(repoId: string): Promise<boolean> {
    try {
      const localPath = path.join(this.tempDir, repoId);
      await fs.access(localPath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get local path for a repository ID
   */
  getLocalPath(repoId: string): string {
    return path.join(this.tempDir, repoId);
  }
}

export default new GitHubService();

// Made with Bob
