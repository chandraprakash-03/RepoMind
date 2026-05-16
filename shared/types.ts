// Shared TypeScript types between frontend and backend

export interface Repository {
  id: string;
  url: string;
  name: string;
  owner: string;
  description: string;
  language: string;
  frameworks: string[];
  languages: Record<string, number>;
  structure: FileNode[];
  summary: string;
  analyzedAt: Date;
  stats: {
    totalFiles: number;
    totalLines: number;
    projectType?: string;
  };
  metadata?: {
    stars: number;
    forks: number;
    defaultBranch: string;
  };
  complexity: string;
}

export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  extension?: string;
  size?: number;
  children?: FileNode[];
}

export interface Explanation {
  purpose: string;
  logic: string;
  functions: FunctionInfo[];
  classes: ClassInfo[];
  dependencies: Dependency[];
  improvements: string[];
}

export interface FunctionInfo {
  name: string;
  description: string;
  parameters: string[];
  returns: string;
  complexity?: number;
}

export interface ClassInfo {
  name: string;
  description: string;
  methods: string[];
  properties: string[];
}

export interface Dependency {
  name: string;
  type: 'external' | 'internal';
  usage: string;
}

export interface Risk {
  id: string;
  type: 'security' | 'code_quality' | 'performance' | 'maintainability';
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  file: string;
  line?: number;
  column?: number;
  description: string;
  codeSnippet?: string;
  suggestion: string;
  impact?: string;
}

export interface TestCase {
  name: string;
  type: 'positive' | 'negative' | 'edge';
  input: any;
  expected: any;
}

export interface Documentation {
  readme: string;
  api: string;
  setup: string;
  contributing: string;
}

export interface TestSuite {
  filePath: string;
  framework: string;
  tests: TestCase[];
  code: string;
}

export interface RiskReport {
  repositoryId: string;
  risks: Risk[];
  summary: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  analyzedAt: Date;
}

export interface AnalysisRequest {
  url: string;
  branch?: string;
}

export interface ExplainRequest {
  repositoryId: string;
  filePath: string;
  includeImprovements?: boolean;
}

export interface GenerateTestsRequest {
  repositoryId: string;
  filePath: string;
  functionName?: string;
  framework?: 'jest' | 'mocha' | 'vitest';
}

export interface RiskAnalysisRequest {
  repositoryId: string;
  scope?: 'full' | 'file';
  filePath?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface RepoMetadata {
  name: string;
  owner: string;
  description: string;
  defaultBranch: string;
  stars: number;
  forks: number;
  language: string;
}

export interface ComplexityMetrics {
  cyclomaticComplexity: number;
  linesOfCode: number;
  rating: 'low' | 'medium' | 'high';
}

// Made with Bob
