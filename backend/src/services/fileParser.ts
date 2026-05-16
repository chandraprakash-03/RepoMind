import fs from 'fs/promises';
import path from 'path';
import logger from '../utils/logger';

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  extension?: string;
  size?: number;
  children?: FileNode[];
}

interface RepositoryStats {
  totalFiles: number;
  totalLines: number;
  totalDirectories: number;
  totalSize: number;
  filesByExtension: Record<string, number>;
  largestFiles: Array<{ path: string; size: number }>;
}

class FileParser {
  private readonly IGNORED_DIRS = new Set([
    'node_modules',
    '.git',
    '.next',
    'dist',
    'build',
    'coverage',
    '.vscode',
    '.idea',
    '__pycache__',
    'venv',
    'env',
  ]);

  private readonly IGNORED_FILES = new Set([
    '.DS_Store',
    'Thumbs.db',
    '.gitignore',
    '.env',
    '.env.local',
    'package-lock.json',
    'yarn.lock',
    'pnpm-lock.yaml',
  ]);

  /**
   * Parse repository directory structure into a tree
   */
  async parseDirectory(
    dirPath: string,
    relativePath: string = '',
    maxDepth: number = 10,
    currentDepth: number = 0
  ): Promise<FileNode[]> {
    if (currentDepth >= maxDepth) {
      return [];
    }

    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true });
      const nodes: FileNode[] = [];

      for (const entry of entries) {
        // Skip ignored directories and files
        if (this.IGNORED_DIRS.has(entry.name) || this.IGNORED_FILES.has(entry.name)) {
          continue;
        }

        const fullPath = path.join(dirPath, entry.name);
        const relPath = path.join(relativePath, entry.name);

        if (entry.isDirectory()) {
          const children = await this.parseDirectory(
            fullPath,
            relPath,
            maxDepth,
            currentDepth + 1
          );

          nodes.push({
            name: entry.name,
            path: relPath,
            type: 'directory',
            children,
          });
        } else if (entry.isFile()) {
          const stats = await fs.stat(fullPath);
          const ext = path.extname(entry.name).toLowerCase();

          nodes.push({
            name: entry.name,
            path: relPath,
            type: 'file',
            extension: ext || undefined,
            size: stats.size,
          });
        }
      }

      // Sort: directories first, then files, both alphabetically
      return nodes.sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === 'directory' ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });
    } catch (error: any) {
      logger.error(`Error parsing directory: ${dirPath}`, error);
      return [];
    }
  }

  /**
   * Calculate repository statistics
   */
  async calculateStats(repoPath: string): Promise<RepositoryStats> {
    const stats: RepositoryStats = {
      totalFiles: 0,
      totalLines: 0,
      totalDirectories: 0,
      totalSize: 0,
      filesByExtension: {},
      largestFiles: [],
    };

    const allFiles: Array<{ path: string; size: number }> = [];

    async function traverse(dirPath: string, parser: FileParser): Promise<void> {
      try {
        const entries = await fs.readdir(dirPath, { withFileTypes: true });

        for (const entry of entries) {
          if (parser.IGNORED_DIRS.has(entry.name) || parser.IGNORED_FILES.has(entry.name)) {
            continue;
          }

          const fullPath = path.join(dirPath, entry.name);

          if (entry.isDirectory()) {
            stats.totalDirectories++;
            await traverse(fullPath, parser);
          } else if (entry.isFile()) {
            const fileStats = await fs.stat(fullPath);
            const ext = path.extname(entry.name).toLowerCase() || '.no-ext';

            stats.totalFiles++;
            stats.totalSize += fileStats.size;
            stats.filesByExtension[ext] = (stats.filesByExtension[ext] || 0) + 1;

            // Count lines for text files (limited to files < 1MB for performance)
            if (fileStats.size < 1024 * 1024) {
              const isText = await parser.isTextFile(fullPath);
              if (isText) {
                const lineCount = await parser.countLines(fullPath);
                stats.totalLines += lineCount.total;
              }
            }

            allFiles.push({
              path: path.relative(repoPath, fullPath),
              size: fileStats.size,
            });
          }
        }
      } catch (error: any) {
        logger.error(`Error traversing directory: ${dirPath}`, error);
      }
    }

    await traverse(repoPath, this);

    // Get top 10 largest files
    stats.largestFiles = allFiles
      .sort((a, b) => b.size - a.size)
      .slice(0, 10);

    return stats;
  }

  /**
   * Detect programming languages based on file extensions
   */
  detectLanguages(filesByExtension: Record<string, number>): Record<string, number> {
    const languageMap: Record<string, string> = {
      '.js': 'JavaScript',
      '.jsx': 'JavaScript',
      '.ts': 'TypeScript',
      '.tsx': 'TypeScript',
      '.py': 'Python',
      '.java': 'Java',
      '.cpp': 'C++',
      '.c': 'C',
      '.cs': 'C#',
      '.go': 'Go',
      '.rs': 'Rust',
      '.rb': 'Ruby',
      '.php': 'PHP',
      '.swift': 'Swift',
      '.kt': 'Kotlin',
      '.scala': 'Scala',
      '.html': 'HTML',
      '.css': 'CSS',
      '.scss': 'SCSS',
      '.sass': 'Sass',
      '.less': 'Less',
      '.vue': 'Vue',
      '.sql': 'SQL',
      '.sh': 'Shell',
      '.bash': 'Bash',
      '.yaml': 'YAML',
      '.yml': 'YAML',
      '.json': 'JSON',
      '.xml': 'XML',
      '.md': 'Markdown',
    };

    const languages: Record<string, number> = {};

    // Count files by language
    for (const [ext, count] of Object.entries(filesByExtension)) {
      const language = languageMap[ext];
      if (language) {
        languages[language] = (languages[language] || 0) + count;
      }
    }

    return languages;
  }

  /**
   * Read file content
   */
  async readFile(filePath: string): Promise<string> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return content;
    } catch (error: any) {
      logger.error(`Error reading file: ${filePath}`, error);
      throw new Error(`Failed to read file: ${error.message}`);
    }
  }

  /**
   * Check if file is text-based (not binary)
   */
  async isTextFile(filePath: string): Promise<boolean> {
    try {
      const buffer = await fs.readFile(filePath);
      const chunk = buffer.slice(0, 512);

      // Check for null bytes (common in binary files)
      for (let i = 0; i < chunk.length; i++) {
        if (chunk[i] === 0) {
          return false;
        }
      }

      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get file metadata
   */
  async getFileMetadata(filePath: string): Promise<{
    size: number;
    created: Date;
    modified: Date;
    extension: string;
  }> {
    try {
      const stats = await fs.stat(filePath);
      const ext = path.extname(filePath).toLowerCase();

      return {
        size: stats.size,
        created: stats.birthtime,
        modified: stats.mtime,
        extension: ext,
      };
    } catch (error: any) {
      logger.error(`Error getting file metadata: ${filePath}`, error);
      throw new Error(`Failed to get file metadata: ${error.message}`);
    }
  }

  /**
   * Find files by pattern (e.g., "*.ts", "package.json")
   */
  async findFiles(
    repoPath: string,
    pattern: string | RegExp
  ): Promise<string[]> {
    const matches: string[] = [];
    const regex = typeof pattern === 'string' 
      ? new RegExp(pattern.replace(/\*/g, '.*'))
      : pattern;

    async function search(dirPath: string, parser: FileParser): Promise<void> {
      try {
        const entries = await fs.readdir(dirPath, { withFileTypes: true });

        for (const entry of entries) {
          if (parser.IGNORED_DIRS.has(entry.name)) {
            continue;
          }

          const fullPath = path.join(dirPath, entry.name);
          const relativePath = path.relative(repoPath, fullPath);

          if (entry.isDirectory()) {
            await search(fullPath, parser);
          } else if (entry.isFile() && regex.test(entry.name)) {
            matches.push(relativePath);
          }
        }
      } catch (error: any) {
        logger.error(`Error searching directory: ${dirPath}`, error);
      }
    }

    await search(repoPath, this);
    return matches;
  }

  /**
   * Count lines of code in a file
   */
  async countLines(filePath: string): Promise<{
    total: number;
    code: number;
    comments: number;
    blank: number;
  }> {
    try {
      const content = await this.readFile(filePath);
      const lines = content.split('\n');

      let code = 0;
      let comments = 0;
      let blank = 0;

      for (const line of lines) {
        const trimmed = line.trim();
        
        if (trimmed === '') {
          blank++;
        } else if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('/*')) {
          comments++;
        } else {
          code++;
        }
      }

      return {
        total: lines.length,
        code,
        comments,
        blank,
      };
    } catch (error: any) {
      logger.error(`Error counting lines: ${filePath}`, error);
      return { total: 0, code: 0, comments: 0, blank: 0 };
    }
  }
}

export default new FileParser();

// Made with Bob
