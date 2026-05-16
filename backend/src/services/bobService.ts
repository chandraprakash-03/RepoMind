import axios, { AxiosInstance } from 'axios';
import config from '../config';
import logger from '../utils/logger';

interface OpenRouterResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

class BobService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: config.openrouterApiUrl,
      headers: {
        'Authorization': `Bearer ${config.openrouterApiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://github.com/repomind',
        'X-Title': 'RepoMind',
      },
      timeout: 60000, // 60 seconds timeout
    });
  }

  /**
   * Send a prompt to OpenRouter AI and get a response
   */
  private async sendPrompt(prompt: string): Promise<string> {
    const systemPrompt = `You are Bob, RepoMind's AI analysis engine. 
Your goal is to provide high-fidelity, professional technical analysis of codebases.

STRICT INSTRUCTIONS:
1. OUTPUT ONLY THE FINAL RESULT. NO SETUP TEXT. NO MONOLOGUES.
2. DO NOT USE ANY XML-LIKE TAGS (e.g., <tool_call>, <thought>, <invoke>).
3. DO NOT hallucinate tool use. You are a text generator only.
4. If JSON is requested, output ONLY valid JSON. If Markdown is requested, output ONLY clean Markdown.
5. START your response immediately with the requested content. No "Here is the analysis" or "I will analyze".
6. Be concise, technical, and accurate.`;

    try {
      logger.debug('Sending prompt to OpenRouter', { promptLength: prompt.length });

      const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ];

      const response = await this.client.post<OpenRouterResponse>('/chat/completions', {
        // Switching to a more stable free model that doesn't force tool-calling blocks
        model: 'openai/gpt-oss-120b:free',
        messages,
        temperature: 0.2, // Very low for maximum stability
        max_tokens: 3000,
      });

      logger.debug('Received response from OpenRouter', {
        tokens: response.data.usage?.total_tokens,
      });

      let content = response.data.choices[0]?.message?.content || '';

      // 1. Aggressively clean up any leaked tags or thought blocks
      // This handles various tool-call formats (<tool_call>, <invoke>, <thought>, etc.)
      const tagsToStrip = ['tool_call', 'invoke', 'thought', 'parameter', 'arg_key', 'arg_value', 'call', 'response', 'metadata'];
      tagsToStrip.forEach(tag => {
        const regex = new RegExp(`<${tag}[\\s\\S]*?>[\\s\\S]*?<\\/${tag}>`, 'gi');
        content = content.replace(regex, '');
        // Also strip orphaned tags
        content = content.replace(new RegExp(`<${tag}[\\s\\S]*?>`, 'gi'), '');
        content = content.replace(new RegExp(`<\\/${tag}>`, 'gi'), '');
      });

      // 2. Remove any remaining lines that look like tool commands or internal monologues
      content = content.split('\n').filter(line => {
        const lowerLine = line.toLowerCase();
        if (lowerLine.includes('tool_call') || lowerLine.includes('invoke:')) return false;
        if (lowerLine.startsWith('let me explore') || lowerLine.startsWith('i\'ll analyze')) return false;
        if (lowerLine.startsWith('i will examine')) return false;
        return true;
      }).join('\n');

      // 3. Remove any trailing/leading conversational filler if the model ignores the "START IMMEDIATELY" instruction
      if (content.includes('##') || content.includes('{')) {
        const markdownStart = content.indexOf('##');
        const jsonStart = content.indexOf('{');

        if (markdownStart !== -1 && (jsonStart === -1 || (markdownStart < jsonStart))) {
          content = content.slice(markdownStart);
        } else if (jsonStart !== -1) {
          content = content.slice(jsonStart);
        }
      }

      return content.trim();
    } catch (error: any) {
      logger.error('Error calling OpenRouter API', {
        httpCode: error.response?.status,
        httpMessage: error.response?.statusText,
        moreInformation: error.response?.data?.error?.message || error.message,
      });
      throw new Error(`OpenRouter API error: ${error.message}`);
    }
  }

  /**
   * Generate a repository summary
   */
  async generateSummary(repoInfo: {
    name: string;
    description: string;
    languages: Record<string, number>;
    frameworks: string[];
    fileCount: number;
  }): Promise<string> {
    const prompt = `Analyze this repository and provide a concise summary (2-3 paragraphs):

Repository: ${repoInfo.name}
Description: ${repoInfo.description || 'No description provided'}
Languages: ${Object.keys(repoInfo.languages).join(', ')}
Frameworks: ${repoInfo.frameworks.join(', ') || 'None detected'}
Total Files: ${repoInfo.fileCount}

Provide a professional summary covering:
1. What this repository does
2. Key technologies and architecture
3. Potential use cases`;

    return this.sendPrompt(prompt);
  }

  /**
   * Explain a code file
   */
  async explainFile(filePath: string, fileContent: string, language: string): Promise<{
    purpose: string;
    logic: string;
    functions: Array<{
      name: string;
      description: string;
      parameters: string[];
      returns: string;
      complexity?: number;
    }>;
    classes: Array<{
      name: string;
      description: string;
      methods: string[];
      properties: string[];
    }>;
    dependencies: Array<{
      name: string;
      type: 'external' | 'internal';
      usage: string;
    }>;
    improvements: string[];
  }> {
    const prompt = `Analyze this ${language} file and provide a detailed explanation in JSON format:

File: ${filePath}
\`\`\`${language}
${fileContent.slice(0, 3000)} ${fileContent.length > 3000 ? '...(truncated)' : ''}
\`\`\`

Provide a JSON response with this structure:
{
  "purpose": "Brief description of file's purpose",
  "logic": "Explanation of main logic flow",
  "functions": [{"name": "", "description": "", "parameters": [], "returns": "", "complexity": 1}],
  "classes": [{"name": "", "description": "", "methods": [], "properties": []}],
  "dependencies": [{"name": "", "type": "external|internal", "usage": ""}],
  "improvements": ["suggestion 1", "suggestion 2"]
}`;

    const response = await this.sendPrompt(prompt);

    try {
      // Extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      logger.warn('Failed to parse JSON response, using fallback');
    }

    // Fallback response
    return {
      purpose: response.split('\n')[0] || 'File analysis',
      logic: response,
      functions: [],
      classes: [],
      dependencies: [],
      improvements: [],
    };
  }

  /**
   * Generate documentation
   */
  async generateDocumentation(type: 'readme' | 'api' | 'setup' | 'contributing', repoInfo: any): Promise<string> {
    const prompts = {
      readme: `Generate a professional README.md for this repository:
Name: ${repoInfo.name}
Description: ${repoInfo.description}
Languages: ${Object.keys(repoInfo.languages || {}).join(', ')}
Frameworks: ${(repoInfo.frameworks || []).join(', ')}

Include: Title, Description, Features, Installation, Usage, Contributing, License sections.`,

      api: `Generate API documentation for this ${repoInfo.name} project.
Frameworks: ${(repoInfo.frameworks || []).join(', ')}

Include: Overview, Endpoints, Request/Response examples, Authentication, Error handling.`,

      setup: `Generate a detailed setup guide for ${repoInfo.name}.
Languages: ${Object.keys(repoInfo.languages || {}).join(', ')}
Frameworks: ${(repoInfo.frameworks || []).join(', ')}

Include: Prerequisites, Installation steps, Configuration, Running the project, Troubleshooting.`,

      contributing: `Generate a contributing guide for ${repoInfo.name}.

Include: Code of conduct, How to contribute, Pull request process, Coding standards, Testing guidelines.`,
    };

    return this.sendPrompt(prompts[type]);
  }

  /**
   * Generate unit tests
   */
  async generateTests(filePath: string, fileContent: string, language: string, framework: string): Promise<{
    tests: Array<{
      name: string;
      type: 'positive' | 'negative' | 'edge';
      input: any;
      expected: any;
    }>;
    code: string;
  }> {
    const prompt = `Generate ${framework} unit tests for this ${language} file:

File: ${filePath}
\`\`\`${language}
${fileContent.slice(0, 2000)}
\`\`\`

Provide:
1. Test cases (positive, negative, edge cases)
2. Complete test code with ${framework}

Format as JSON:
{
  "tests": [{"name": "", "type": "positive|negative|edge", "input": {}, "expected": {}}],
  "code": "complete test file code"
}`;

    const response = await this.sendPrompt(prompt);

    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      logger.warn('Failed to parse test JSON, using fallback');
    }

    return {
      tests: [
        { name: 'Basic test', type: 'positive', input: {}, expected: {} },
      ],
      code: response,
    };
  }

  /**
   * Analyze risks
   */
  async analyzeRisks(repoInfo: any, files: string[]): Promise<Array<{
    type: 'security' | 'code_quality' | 'performance' | 'maintainability';
    category: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    file: string;
    line?: number;
    description: string;
    suggestion: string;
    impact?: string;
  }>> {
    const prompt = `Analyze potential risks in this repository:

Repository: ${repoInfo.name}
Languages: ${Object.keys(repoInfo.languages || {}).join(', ')}
Frameworks: ${(repoInfo.frameworks || []).join(', ')}
Files: ${files.slice(0, 20).join(', ')}

Identify risks in these categories:
- Security vulnerabilities
- Code quality issues
- Performance bottlenecks
- Maintainability concerns

Provide JSON array:
[{
  "type": "security|code_quality|performance|maintainability",
  "category": "specific issue",
  "severity": "low|medium|high|critical",
  "file": "filename",
  "description": "what's wrong",
  "suggestion": "how to fix",
  "impact": "potential impact"
}]`;

    const response = await this.sendPrompt(prompt);

    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      logger.warn('Failed to parse risks JSON, using fallback');
    }

    return [
      {
        type: 'code_quality',
        category: 'General Analysis',
        severity: 'low',
        file: 'repository',
        description: response.slice(0, 200),
        suggestion: 'Review the analysis and apply improvements',
        impact: 'Varies by issue',
      },
    ];
  }
}

export default new BobService();

// Made with Bob
