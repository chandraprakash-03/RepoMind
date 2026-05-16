import path from 'path';
import fileParser from './fileParser';
import bobService from './bobService';
import logger from '../utils/logger';

interface Framework {
  name: string;
  confidence: 'high' | 'medium' | 'low';
  indicators: string[];
}

class RepoAnalyzer {
  /**
   * Detect frameworks used in the repository
   */
  async detectFrameworks(repoPath: string): Promise<string[]> {
    const frameworks: Framework[] = [];

    try {
      // Check for package.json (Node.js projects)
      const packageJsonFiles = await fileParser.findFiles(repoPath, 'package.json');
      if (packageJsonFiles.length > 0) {
        const packageJsonPath = path.join(repoPath, packageJsonFiles[0]);
        const content = await fileParser.readFile(packageJsonPath);
        const packageJson = JSON.parse(content);
        
        const deps = {
          ...packageJson.dependencies,
          ...packageJson.devDependencies,
        };

        // Detect JavaScript/TypeScript frameworks
        if (deps['next']) {
          frameworks.push({ name: 'Next.js', confidence: 'high', indicators: ['package.json'] });
        }
        if (deps['react']) {
          frameworks.push({ name: 'React', confidence: 'high', indicators: ['package.json'] });
        }
        if (deps['vue']) {
          frameworks.push({ name: 'Vue.js', confidence: 'high', indicators: ['package.json'] });
        }
        if (deps['angular'] || deps['@angular/core']) {
          frameworks.push({ name: 'Angular', confidence: 'high', indicators: ['package.json'] });
        }
        if (deps['express']) {
          frameworks.push({ name: 'Express', confidence: 'high', indicators: ['package.json'] });
        }
        if (deps['nestjs'] || deps['@nestjs/core']) {
          frameworks.push({ name: 'NestJS', confidence: 'high', indicators: ['package.json'] });
        }
        if (deps['tailwindcss']) {
          frameworks.push({ name: 'TailwindCSS', confidence: 'high', indicators: ['package.json'] });
        }
        if (deps['typescript']) {
          frameworks.push({ name: 'TypeScript', confidence: 'high', indicators: ['package.json'] });
        }
      }

      // Check for requirements.txt (Python projects)
      const requirementsFiles = await fileParser.findFiles(repoPath, 'requirements.txt');
      if (requirementsFiles.length > 0) {
        const requirementsPath = path.join(repoPath, requirementsFiles[0]);
        const content = await fileParser.readFile(requirementsPath);
        
        if (content.includes('django')) {
          frameworks.push({ name: 'Django', confidence: 'high', indicators: ['requirements.txt'] });
        }
        if (content.includes('flask')) {
          frameworks.push({ name: 'Flask', confidence: 'high', indicators: ['requirements.txt'] });
        }
        if (content.includes('fastapi')) {
          frameworks.push({ name: 'FastAPI', confidence: 'high', indicators: ['requirements.txt'] });
        }
      }

      // Check for pom.xml (Java/Maven projects)
      const pomFiles = await fileParser.findFiles(repoPath, 'pom.xml');
      if (pomFiles.length > 0) {
        const pomPath = path.join(repoPath, pomFiles[0]);
        const content = await fileParser.readFile(pomPath);
        
        if (content.includes('spring-boot')) {
          frameworks.push({ name: 'Spring Boot', confidence: 'high', indicators: ['pom.xml'] });
        }
      }

      // Check for build.gradle (Java/Gradle projects)
      const gradleFiles = await fileParser.findFiles(repoPath, 'build.gradle');
      if (gradleFiles.length > 0) {
        const gradlePath = path.join(repoPath, gradleFiles[0]);
        const content = await fileParser.readFile(gradlePath);
        
        if (content.includes('spring-boot')) {
          frameworks.push({ name: 'Spring Boot', confidence: 'high', indicators: ['build.gradle'] });
        }
      }

      // Check for Gemfile (Ruby projects)
      const gemfiles = await fileParser.findFiles(repoPath, 'Gemfile');
      if (gemfiles.length > 0) {
        const gemfilePath = path.join(repoPath, gemfiles[0]);
        const content = await fileParser.readFile(gemfilePath);
        
        if (content.includes('rails')) {
          frameworks.push({ name: 'Ruby on Rails', confidence: 'high', indicators: ['Gemfile'] });
        }
      }

      // Check for go.mod (Go projects)
      const goModFiles = await fileParser.findFiles(repoPath, 'go.mod');
      if (goModFiles.length > 0) {
        const goModPath = path.join(repoPath, goModFiles[0]);
        const content = await fileParser.readFile(goModPath);
        
        if (content.includes('gin-gonic/gin')) {
          frameworks.push({ name: 'Gin', confidence: 'high', indicators: ['go.mod'] });
        }
      }

      // Check for Cargo.toml (Rust projects)
      const cargoFiles = await fileParser.findFiles(repoPath, 'Cargo.toml');
      if (cargoFiles.length > 0) {
        const cargoPath = path.join(repoPath, cargoFiles[0]);
        const content = await fileParser.readFile(cargoPath);
        
        if (content.includes('actix-web')) {
          frameworks.push({ name: 'Actix Web', confidence: 'high', indicators: ['Cargo.toml'] });
        }
      }

      // Return unique framework names
      return [...new Set(frameworks.map(f => f.name))];
    } catch (error: any) {
      logger.error('Error detecting frameworks', error);
      return [];
    }
  }

  /**
   * Analyze repository and generate comprehensive summary
   */
  async analyzeRepository(
    repoPath: string,
    repoName: string,
    description: string
  ): Promise<{
    frameworks: string[];
    languages: Record<string, number>;
    structure: any[];
    stats: any;
    summary: string;
  }> {
    try {
      logger.info(`Analyzing repository: ${repoName}`);

      // Parse directory structure
      const structure = await fileParser.parseDirectory(repoPath);

      // Calculate statistics
      const stats = await fileParser.calculateStats(repoPath);

      // Detect languages
      const languages = fileParser.detectLanguages(stats.filesByExtension);

      // Detect frameworks
      const frameworks = await this.detectFrameworks(repoPath);

      logger.info(`Detected ${frameworks.length} frameworks and ${Object.keys(languages).length} languages`);

      // Generate AI summary using Bob
      const summary = await bobService.generateSummary({
        name: repoName,
        description,
        languages,
        frameworks,
        fileCount: stats.totalFiles
      });

      return {
        frameworks,
        languages,
        structure,
        stats,
        summary,
      };
    } catch (error: any) {
      logger.error('Error analyzing repository', error);
      throw new Error(`Failed to analyze repository: ${error.message}`);
    }
  }

  /**
   * Detect project type based on files and structure
   */
  async detectProjectType(repoPath: string): Promise<string> {
    try {
      const files = await fileParser.findFiles(repoPath, '*');
      const fileNames = files.map(f => path.basename(f));

      // Web application indicators
      if (fileNames.includes('package.json')) {
        const packageJsonPath = path.join(repoPath, 'package.json');
        const content = await fileParser.readFile(packageJsonPath);
        const packageJson = JSON.parse(content);

        if (packageJson.dependencies?.['next']) return 'Next.js Web Application';
        if (packageJson.dependencies?.['react']) return 'React Web Application';
        if (packageJson.dependencies?.['vue']) return 'Vue.js Web Application';
        if (packageJson.dependencies?.['express']) return 'Node.js Backend API';
      }

      // Python projects
      if (fileNames.includes('requirements.txt') || fileNames.includes('setup.py')) {
        return 'Python Application';
      }

      // Java projects
      if (fileNames.includes('pom.xml')) return 'Java Maven Project';
      if (fileNames.includes('build.gradle')) return 'Java Gradle Project';

      // Go projects
      if (fileNames.includes('go.mod')) return 'Go Application';

      // Rust projects
      if (fileNames.includes('Cargo.toml')) return 'Rust Application';

      // Ruby projects
      if (fileNames.includes('Gemfile')) return 'Ruby Application';

      // Mobile apps
      if (fileNames.includes('pubspec.yaml')) return 'Flutter Mobile App';
      if (fileNames.includes('ios') && fileNames.includes('android')) return 'React Native Mobile App';

      return 'Unknown Project Type';
    } catch (error: any) {
      logger.error('Error detecting project type', error);
      return 'Unknown';
    }
  }

  /**
   * Get repository complexity score (1-10)
   */
  async calculateComplexity(repoPath: string): Promise<number> {
    try {
      const stats = await fileParser.calculateStats(repoPath);
      
      let score = 0;

      // File count factor (0-3 points)
      if (stats.totalFiles > 500) score += 3;
      else if (stats.totalFiles > 200) score += 2;
      else if (stats.totalFiles > 50) score += 1;

      // Directory depth factor (0-2 points)
      if (stats.totalDirectories > 100) score += 2;
      else if (stats.totalDirectories > 50) score += 1;

      // Language diversity factor (0-2 points)
      const languages = fileParser.detectLanguages(stats.filesByExtension);
      const langCount = Object.keys(languages).length;
      if (langCount > 5) score += 2;
      else if (langCount > 3) score += 1;

      // Framework count factor (0-2 points)
      const frameworks = await this.detectFrameworks(repoPath);
      if (frameworks.length > 5) score += 2;
      else if (frameworks.length > 3) score += 1;

      // Size factor (0-1 point)
      if (stats.totalSize > 10 * 1024 * 1024) score += 1; // > 10MB

      return Math.min(score, 10);
    } catch (error: any) {
      logger.error('Error calculating complexity', error);
      return 5; // Default medium complexity
    }
  }

  /**
   * Generate architecture diagram description
   */
  async generateArchitectureDiagram(
    repoPath: string,
    _frameworks: string[]
  ): Promise<string> {
    try {
      // Find key directories
      const structure = await fileParser.parseDirectory(repoPath, '', 2);
      const directories = structure
        .filter(node => node.type === 'directory')
        .map(node => node.name);

      // Generate Mermaid diagram
      let diagram = 'graph TB\n';
      diagram += '  A[Repository] --> B[Frontend]\n';
      diagram += '  A --> C[Backend]\n';
      diagram += '  A --> D[Database]\n';

      if (directories.includes('src')) {
        diagram += '  B --> E[src/]\n';
      }
      if (directories.includes('components')) {
        diagram += '  E --> F[components/]\n';
      }
      if (directories.includes('pages')) {
        diagram += '  E --> G[pages/]\n';
      }

      return diagram;
    } catch (error: any) {
      logger.error('Error generating architecture diagram', error);
      return 'graph TB\n  A[Repository]';
    }
  }
}

export default new RepoAnalyzer();

// Made with Bob
