import axios, { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_BASE_URL}/api`,
      timeout: 120000, // 2 minutes for long operations
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response) {
          // Server responded with error
          const message = (error.response.data as any)?.error || 'An error occurred';
          throw new Error(message);
        } else if (error.request) {
          // Request made but no response
          throw new Error('No response from server. Please check if the backend is running.');
        } else {
          // Error in request setup
          throw new Error(error.message);
        }
      }
    );
  }

  // Health check
  async healthCheck() {
    const response = await this.client.get('/health');
    return response.data;
  }

  // Repository operations
  async analyzeRepository(url: string, branch?: string) {
    const response = await this.client.post('/repository/analyze', { url, branch });
    return response.data;
  }

  async getRepository(id: string) {
    const response = await this.client.get(`/repository/${id}`);
    return response.data;
  }

  async getRepositoryStructure(id: string) {
    const response = await this.client.get(`/repository/${id}/structure`);
    return response.data;
  }

  async getRepositorySummary(id: string) {
    const response = await this.client.get(`/repository/${id}/summary`);
    return response.data;
  }

  async getFileContent(id: string, filePath: string) {
    const response = await this.client.get(`/repository/${id}/file`, {
      params: { filePath },
    });
    return response.data;
  }

  async deleteRepository(id: string) {
    const response = await this.client.delete(`/repository/${id}`);
    return response.data;
  }

  async listRepositories() {
    const response = await this.client.get('/repository/list');
    return response.data;
  }

  // Analysis operations
  async explainFile(repositoryId: string, filePath: string, includeImprovements = true) {
    const response = await this.client.post('/analysis/explain', {
      repositoryId,
      filePath,
      includeImprovements,
    });
    return response.data;
  }

  async getImprovements(repositoryId: string, filePath: string) {
    const response = await this.client.post('/analysis/improve', {
      repositoryId,
      filePath,
    });
    return response.data;
  }

  async analyzeComplexity(repositoryId: string, filePath: string) {
    const response = await this.client.post('/analysis/complexity', {
      repositoryId,
      filePath,
    });
    return response.data;
  }

  // Documentation operations
  async generateReadme(repositoryId: string) {
    const response = await this.client.post('/documentation/readme', { repositoryId });
    return response.data;
  }

  async generateApiDocs(repositoryId: string) {
    const response = await this.client.post('/documentation/api', { repositoryId });
    return response.data;
  }

  async generateSetupGuide(repositoryId: string) {
    const response = await this.client.post('/documentation/setup', { repositoryId });
    return response.data;
  }

  async generateContributingGuide(repositoryId: string) {
    const response = await this.client.post('/documentation/contributing', { repositoryId });
    return response.data;
  }

  async generateDocumentation(repositoryId: string) {
    const readme = await this.generateReadme(repositoryId);
    const api = await this.generateApiDocs(repositoryId);
    const setup = await this.generateSetupGuide(repositoryId);
    const contributing = await this.generateContributingGuide(repositoryId);
    
    return {
      success: true,
      data: {
        readme: readme.data.content || readme.data,
        api: api.data.content || api.data,
        setup: setup.data.content || setup.data,
        contributing: contributing.data.content || contributing.data,
      },
    };
  }

  // Test generation operations
  async generateTests(
    repositoryId: string,
    filePath: string,
    functionName?: string,
    framework = 'jest'
  ) {
    const response = await this.client.post('/tests/generate', {
      repositoryId,
      filePath,
      functionName,
      framework,
    });
    return response.data;
  }

  async generateBatchTests(repositoryId: string, files: string[], framework = 'jest') {
    const response = await this.client.post('/tests/batch', {
      repositoryId,
      files,
      framework,
    });
    return response.data;
  }

  // Risk detection operations
  async analyzeRisks(repositoryId: string, scope = 'full', filePath?: string) {
    const response = await this.client.post('/risks/analyze', {
      repositoryId,
      scope,
      filePath,
    });
    return response.data;
  }

  async getRiskReport(reportId: string) {
    const response = await this.client.get(`/risks/${reportId}/report`);
    return response.data;
  }

  async listRiskReports() {
    const response = await this.client.get('/risks/reports');
    return response.data;
  }
}

export const api = new ApiClient();
export default api;

// Made with Bob
