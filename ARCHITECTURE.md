# RepoMind - Architecture Design Document

## 🎯 Project Overview

RepoMind is an AI-powered codebase intelligence assistant that helps developers quickly understand and improve unfamiliar repositories using IBM Bob AI.

**Target**: Hackathon Demo (Fast Implementation, Polished UI)
**Deployment**: Monorepo (Frontend + Backend together)

---

## 🏗️ System Architecture

```mermaid
graph TB
    User[User Browser] --> NextJS[Next.js Frontend]
    NextJS --> API[Express Backend API]
    API --> GitHub[GitHub API]
    API --> Bob[IBM Bob AI API]
    API --> FileSystem[Local File System]
    API --> Parser[Code Parser]
    
    subgraph Frontend Layer
        NextJS --> Pages[Pages/Routes]
        Pages --> Components[React Components]
        Components --> Monaco[Monaco Editor]
        Components --> Mermaid[Mermaid Diagrams]
    end
    
    subgraph Backend Layer
        API --> RepoService[Repository Service]
        API --> AIService[AI Service]
        API --> AnalysisService[Analysis Service]
        
        RepoService --> GitHub
        RepoService --> FileSystem
        
        AIService --> Bob
        
        AnalysisService --> Parser
        AnalysisService --> AIService
    end
```

---

## 📁 Project Structure

```
repomind/
├── frontend/                    # Next.js application
│   ├── src/
│   │   ├── app/                # App router pages
│   │   │   ├── page.tsx        # Landing page
│   │   │   ├── dashboard/      # Repository dashboard
│   │   │   ├── analyze/        # File analysis page
│   │   │   └── layout.tsx      # Root layout
│   │   ├── components/         # React components
│   │   │   ├── ui/             # UI primitives
│   │   │   ├── RepoInput.tsx   # Repository URL input
│   │   │   ├── FileExplorer.tsx
│   │   │   ├── CodeViewer.tsx  # Monaco editor wrapper
│   │   │   ├── ExplanationPanel.tsx
│   │   │   ├── DocumentationView.tsx
│   │   │   ├── TestGenerator.tsx
│   │   │   ├── RiskDashboard.tsx
│   │   │   └── DiagramView.tsx # Mermaid diagrams
│   │   ├── lib/                # Utilities
│   │   │   ├── api.ts          # API client
│   │   │   └── utils.ts
│   │   └── styles/
│   │       └── globals.css     # Tailwind styles
│   ├── public/
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── tsconfig.json
│
├── backend/                     # Express API server
│   ├── src/
│   │   ├── server.ts           # Express app entry
│   │   ├── routes/             # API routes
│   │   │   ├── repository.ts   # Repo operations
│   │   │   ├── analysis.ts     # Code analysis
│   │   │   ├── documentation.ts
│   │   │   ├── tests.ts
│   │   │   └── risks.ts
│   │   ├── services/           # Business logic
│   │   │   ├── githubService.ts
│   │   │   ├── bobService.ts   # IBM Bob integration
│   │   │   ├── repoAnalyzer.ts
│   │   │   ├── fileParser.ts
│   │   │   └── codeAnalyzer.ts
│   │   ├── utils/              # Helpers
│   │   │   ├── logger.ts
│   │   │   ├── validators.ts
│   │   │   └── fileUtils.ts
│   │   ├── types/              # TypeScript types
│   │   │   └── index.ts
│   │   └── config/             # Configuration
│   │       └── index.ts
│   ├── temp/                   # Temporary repo clones
│   ├── package.json
│   └── tsconfig.json
│
├── shared/                      # Shared types/utils
│   └── types.ts
│
├── docs/                        # Documentation
│   ├── API.md
│   └── DEMO_SCRIPT.md
│
├── .env.example
├── .gitignore
├── package.json                 # Root package.json
├── README.md
└── ARCHITECTURE.md             # This file
```

---

## 🔌 API Endpoints

### Repository Operations
- `POST /api/repository/analyze` - Clone and analyze repository
- `GET /api/repository/:id/structure` - Get repository file tree
- `GET /api/repository/:id/summary` - Get high-level summary
- `GET /api/repository/:id/file` - Get specific file content

### File Analysis
- `POST /api/analysis/explain` - Explain file purpose and logic
- `POST /api/analysis/improve` - Suggest improvements

### Documentation
- `POST /api/documentation/readme` - Generate README
- `POST /api/documentation/api` - Generate API docs
- `POST /api/documentation/setup` - Generate setup guide
- `POST /api/documentation/contributing` - Generate contribution guide

### Test Generation
- `POST /api/tests/generate` - Generate unit tests for file/function

### Risk Detection
- `POST /api/risks/analyze` - Detect code risks and issues
- `GET /api/risks/:id/report` - Get full risk report

---

## 🔄 Data Flow

### 1. Repository Analysis Flow
```mermaid
sequenceDiagram
    User->>Frontend: Enter GitHub URL
    Frontend->>Backend: POST /api/repository/analyze
    Backend->>GitHub API: Fetch repo metadata
    Backend->>FileSystem: Clone repository
    Backend->>Parser: Parse file structure
    Backend->>Bob AI: Generate summary
    Bob AI-->>Backend: Summary response
    Backend-->>Frontend: Analysis result
    Frontend-->>User: Display dashboard
```

### 2. File Explanation Flow
```mermaid
sequenceDiagram
    User->>Frontend: Select file
    Frontend->>Backend: POST /api/analysis/explain
    Backend->>FileSystem: Read file content
    Backend->>Parser: Parse code structure
    Backend->>Bob AI: Request explanation
    Bob AI-->>Backend: Detailed explanation
    Backend-->>Frontend: Explanation data
    Frontend-->>User: Display in panel
```

### 3. Documentation Generation Flow
```mermaid
sequenceDiagram
    User->>Frontend: Request documentation
    Frontend->>Backend: POST /api/documentation/readme
    Backend->>FileSystem: Analyze project files
    Backend->>Bob AI: Generate documentation
    Bob AI-->>Backend: Documentation content
    Backend-->>Frontend: Formatted docs
    Frontend-->>User: Display/Download
```

---

## 🧩 Core Components

### Frontend Components

#### 1. **RepoInput Component**
- GitHub URL input with validation
- Loading state during analysis
- Error handling for invalid URLs

#### 2. **FileExplorer Component**
- Tree view of repository structure
- File type icons
- Search/filter functionality
- Click to select files

#### 3. **CodeViewer Component**
- Monaco Editor integration
- Syntax highlighting
- Line numbers
- Read-only mode

#### 4. **ExplanationPanel Component**
- AI-generated explanations
- Collapsible sections (purpose, logic, dependencies)
- Copy to clipboard functionality

#### 5. **DocumentationView Component**
- Tabbed interface (README, Setup, API, Contributing)
- Markdown preview
- Download buttons

#### 6. **TestGenerator Component**
- Function selector
- Generated test code display
- Framework selection (Jest, Mocha, etc.)

#### 7. **RiskDashboard Component**
- Risk severity indicators
- Categorized issues
- Code snippets with problems
- Suggested fixes

#### 8. **DiagramView Component**
- Mermaid.js integration
- Architecture diagrams
- Flow diagrams
- Zoom/pan controls

### Backend Services

#### 1. **GitHub Service**
```typescript
class GitHubService {
  async cloneRepository(url: string): Promise<string>
  async getRepoMetadata(url: string): Promise<RepoMetadata>
  async validateRepoUrl(url: string): Promise<boolean>
}
```

#### 2. **Bob Service** (IBM Bob AI Integration)
```typescript
class BobService {
  async generateSummary(context: string): Promise<string>
  async explainCode(code: string, context: string): Promise<Explanation>
  async generateDocumentation(files: FileInfo[]): Promise<Documentation>
  async generateTests(code: string): Promise<TestCode>
  async analyzeRisks(code: string): Promise<Risk[]>
}
```

#### 3. **Repository Analyzer**
```typescript
class RepoAnalyzer {
  async analyzeStructure(repoPath: string): Promise<RepoStructure>
  async detectFrameworks(files: FileInfo[]): Promise<Framework[]>
  async detectLanguages(files: FileInfo[]): Promise<Language[]>
  async generateArchitectureDiagram(structure: RepoStructure): Promise<string>
}
```

#### 4. **File Parser**
```typescript
class FileParser {
  async parseFile(filePath: string): Promise<ParsedFile>
  async extractFunctions(code: string): Promise<Function[]>
  async extractClasses(code: string): Promise<Class[]>
  async extractDependencies(code: string): Promise<Dependency[]>
}
```

#### 5. **Code Analyzer**
```typescript
class CodeAnalyzer {
  async detectDuplication(files: FileInfo[]): Promise<Duplication[]>
  async findHardcodedSecrets(code: string): Promise<Secret[]>
  async analyzeComplexity(code: string): Promise<ComplexityReport>
  async findMissingValidation(code: string): Promise<ValidationIssue[]>
}
```

---

## 🎨 UI/UX Design Principles

### Color Scheme
- Primary: Blue (#3B82F6) - Trust, technology
- Secondary: Purple (#8B5CF6) - AI, intelligence
- Success: Green (#10B981) - Positive feedback
- Warning: Yellow (#F59E0B) - Caution
- Danger: Red (#EF4444) - Risks, errors
- Background: Dark (#1F2937) with light text for modern look

### Layout
- **Landing Page**: Hero section with demo video/GIF, feature highlights
- **Dashboard**: Sidebar (file explorer) + Main content area + Right panel (details)
- **Responsive**: Mobile-friendly with collapsible panels

### Interactions
- Smooth transitions and animations
- Loading skeletons for better UX
- Toast notifications for actions
- Keyboard shortcuts for power users

---

## 🔐 Security Considerations

1. **API Key Protection**
   - Store IBM Bob API key in environment variables
   - Never expose in frontend code
   - Use backend proxy for all AI requests

2. **Repository Access**
   - Only clone public repositories
   - Implement rate limiting
   - Clean up temporary files after analysis

3. **Input Validation**
   - Validate GitHub URLs
   - Sanitize file paths
   - Limit file sizes for analysis

4. **Error Handling**
   - Graceful degradation
   - User-friendly error messages
   - Logging for debugging

---

## 📊 Data Models

### Repository
```typescript
interface Repository {
  id: string;
  url: string;
  name: string;
  owner: string;
  description: string;
  language: string;
  frameworks: string[];
  structure: FileNode[];
  summary: string;
  analyzedAt: Date;
}
```

### FileNode
```typescript
interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  extension?: string;
  size?: number;
  children?: FileNode[];
}
```

### Explanation
```typescript
interface Explanation {
  purpose: string;
  logic: string;
  functions: FunctionInfo[];
  classes: ClassInfo[];
  dependencies: string[];
  improvements: string[];
}
```

### Risk
```typescript
interface Risk {
  type: 'duplication' | 'secret' | 'validation' | 'complexity' | 'performance';
  severity: 'low' | 'medium' | 'high' | 'critical';
  file: string;
  line: number;
  description: string;
  suggestion: string;
  codeSnippet: string;
}
```

---

## 🚀 Implementation Strategy

### Phase 1: Foundation (Days 1-2)
1. Set up monorepo structure
2. Configure Next.js + Express
3. Integrate IBM Bob API
4. Create basic UI layout

### Phase 2: Core Features (Days 3-4)
1. Repository cloning and analysis
2. File explorer and code viewer
3. File explanation feature
4. Basic documentation generation

### Phase 3: Advanced Features (Days 5-6)
1. Test generation
2. Risk detection
3. Mermaid diagram generation
4. Polish UI/UX

### Phase 4: Demo Preparation (Day 7)
1. Create sample outputs
2. Add demo data
3. Write demo script
4. Final testing and bug fixes

---

## 🎯 Success Metrics

### For Hackathon Demo
- ✅ Successfully analyze a real GitHub repository
- ✅ Generate accurate file explanations
- ✅ Create useful documentation
- ✅ Identify at least 3 types of code risks
- ✅ Generate working unit tests
- ✅ Display architecture diagrams
- ✅ Smooth, polished UI with no major bugs

### Technical Goals
- Response time < 5 seconds for file analysis
- Support repositories up to 1000 files
- Handle at least 5 programming languages
- 90%+ accuracy in framework detection

---

## 🛠️ Technology Justification

### Frontend: Next.js
- ✅ React-based, modern framework
- ✅ Built-in routing and API routes
- ✅ Great developer experience
- ✅ Easy deployment

### Styling: TailwindCSS
- ✅ Rapid UI development
- ✅ Consistent design system
- ✅ Small bundle size
- ✅ Highly customizable

### Backend: Express
- ✅ Lightweight and flexible
- ✅ Large ecosystem
- ✅ Easy to integrate with Next.js
- ✅ Perfect for hackathon speed

### Code Editor: Monaco
- ✅ VS Code's editor
- ✅ Excellent syntax highlighting
- ✅ Feature-rich
- ✅ Great UX

### Diagrams: Mermaid.js
- ✅ Text-based diagrams
- ✅ Easy to generate programmatically
- ✅ Beautiful output
- ✅ No external dependencies

---

## 📝 Notes for Implementation

1. **Keep it Simple**: Focus on core features that demo well
2. **Mock When Needed**: Use sample data for complex operations during demo
3. **Error Handling**: Always show user-friendly messages
4. **Loading States**: Keep users informed during long operations
5. **Comments**: Add helpful comments for hackathon judges
6. **README**: Write clear setup instructions
7. **Demo Script**: Prepare a 3-5 minute demo walkthrough

---

## 🎬 Demo Flow

1. **Introduction** (30s)
   - Show landing page
   - Explain RepoMind's purpose

2. **Repository Analysis** (1m)
   - Enter GitHub URL
   - Show analysis in progress
   - Display repository summary and structure

3. **File Explanation** (1m)
   - Select a complex file
   - Show AI-generated explanation
   - Highlight key insights

4. **Documentation Generation** (1m)
   - Generate README
   - Show API documentation
   - Display setup guide

5. **Risk Detection** (1m)
   - Show risk dashboard
   - Highlight critical issues
   - Display suggestions

6. **Test Generation** (30s)
   - Select a function
   - Generate unit tests
   - Show test code

7. **Conclusion** (30s)
   - Recap features
   - Mention future improvements
   - Thank judges

---

## 🔮 Future Enhancements (Post-Hackathon)

- Multi-repository comparison
- Code refactoring suggestions
- Integration with CI/CD pipelines
- Team collaboration features
- Custom AI model training
- Browser extension
- VS Code extension
- Real-time code analysis
- Performance profiling
- Security vulnerability scanning
