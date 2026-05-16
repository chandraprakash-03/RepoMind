'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import type { Repository, FileNode, Explanation, Documentation, TestSuite, RiskReport } from '@/shared/types';
import FileExplorer from '@/components/FileExplorer';
import CodeViewer from '@/components/CodeViewer';
import ExplanationPanel from '@/components/ExplanationPanel';
import DocumentationPanel from '@/components/DocumentationPanel';
import TestsPanel from '@/components/TestsPanel';
import RisksPanel from '@/components/RisksPanel';
import ThemeToggle from '@/components/ThemeToggle';
import { 
  HiOutlineChevronLeft,
  HiOutlineCube,
  HiOutlineFolder,
  HiOutlineDocumentText,
  HiOutlineBeaker,
  HiOutlineShieldExclamation,
  HiOutlineChartBar,
  HiOutlineArrowTopRightOnSquare,
  HiOutlineShare
} from 'react-icons/hi2';

type TabType = 'overview' | 'files' | 'docs' | 'tests' | 'risks';

export default function DashboardPage() {
  const params = useParams();
  const router = useRouter();
  const repoId = params.id as string;

  const [repository, setRepository] = useState<Repository | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [fileContent, setFileContent] = useState<string>('');
  const [explanation, setExplanation] = useState<Explanation | null>(null);
  const [documentation, setDocumentation] = useState<Documentation | null>(null);
  const [tests, setTests] = useState<TestSuite | null>(null);
  const [risks, setRisks] = useState<RiskReport | null>(null);

  useEffect(() => {
    if (repoId) {
      loadRepository();
    }
  }, [repoId]);

  const loadRepository = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.getRepository(repoId);
      
      if (response.success && response.data) {
        setRepository(response.data);
      } else {
        setError('Repository not found or analysis failed');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load repository');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (file: FileNode) => {
    if (file.type === 'directory') return;
    
    setSelectedFile(file);
    setExplanation(null);
    
    try {
      const response = await api.getFileContent(repoId, file.path);
      if (response.success && response.data) {
        setFileContent(response.data.content);
      }
    } catch (err) {
      console.error('Failed to load file content:', err);
    }
  };

  const handleExplainFile = async () => {
    if (!selectedFile) return;
    
    try {
      const response = await api.explainFile(repoId, selectedFile.path);
      if (response.success && response.data) {
        setExplanation(response.data);
      }
    } catch (err) {
      console.error('Failed to explain file:', err);
    }
  };

  const handleGenerateDocs = async () => {
    try {
      const response = await api.generateDocumentation(repoId);
      if (response.success && response.data) {
        setDocumentation(response.data);
        setActiveTab('docs');
      }
    } catch (err) {
      console.error('Failed to generate documentation:', err);
    }
  };

  const handleGenerateTests = async () => {
    if (!selectedFile) return;
    
    try {
      const response = await api.generateTests(repoId, selectedFile.path);
      if (response.success && response.data) {
        setTests(response.data);
        setActiveTab('tests');
      }
    } catch (err) {
      console.error('Failed to generate tests:', err);
    }
  };

  const handleAnalyzeRisks = async () => {
    try {
      const response = await api.analyzeRisks(repoId);
      if (response.success && response.data) {
        setRisks(response.data);
        setActiveTab('risks');
      }
    } catch (err) {
      console.error('Failed to analyze risks:', err);
    }
  };

  const stats = useMemo(() => {
    if (!repository) return [];
    return [
      { label: 'Total Files', value: repository.stats.totalFiles, icon: <HiOutlineFolder /> },
      { label: 'Total Lines', value: (repository.stats.totalLines || 0).toLocaleString(), icon: <HiOutlineDocumentText /> },
      { label: 'Complexity', value: repository.complexity, icon: <HiOutlineCube /> },
    ];
  }, [repository]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-border border-t-foreground rounded-full animate-spin"></div>
        <p className="mt-8 text-xs font-black uppercase tracking-[0.3em] text-foreground animate-pulse">Initializing Analysis System</p>
      </div>
    );
  }

  if (error || !repository) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6 text-center">
        <div className="border border-foreground p-12 max-w-md bg-background">
          <div className="w-16 h-16 border border-foreground flex items-center justify-center mx-auto mb-8">
            <HiOutlineShieldExclamation className="text-3xl text-foreground" />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-4">CRITICAL ERROR</h2>
          <p className="text-muted text-sm font-medium mb-8 uppercase tracking-widest leading-relaxed">{error || 'The requested repository ID is not in our system.'}</p>
          <button
            onClick={() => router.push('/')}
            className="btn-primary w-full"
          >
            RETURN TO TERMINAL
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden transition-colors duration-300">
      {/* Sidebar - Navigation */}
      <aside className="w-20 border-r border-border bg-background flex flex-col items-center py-10 gap-10 z-30">
        <div className="w-10 h-10 bg-foreground flex items-center justify-center">
          <HiOutlineCube className="text-background text-2xl" />
        </div>
        
        <nav className="flex flex-col gap-6">
          <NavIcon 
            icon={<HiOutlineChartBar />} 
            active={activeTab === 'overview'} 
            onClick={() => setActiveTab('overview')} 
            label="OVERVIEW"
          />
          <NavIcon 
            icon={<HiOutlineFolder />} 
            active={activeTab === 'files'} 
            onClick={() => setActiveTab('files')} 
            label="RESOURCES"
          />
          <NavIcon 
            icon={<HiOutlineDocumentText />} 
            active={activeTab === 'docs'} 
            onClick={() => setActiveTab('docs')} 
            label="INTEL"
          />
          <NavIcon 
            icon={<HiOutlineBeaker />} 
            active={activeTab === 'tests'} 
            onClick={() => setActiveTab('tests')} 
            label="QUALITY"
          />
          <NavIcon 
            icon={<HiOutlineShieldExclamation />} 
            active={activeTab === 'risks'} 
            onClick={() => setActiveTab('risks')} 
            label="SECURITY"
          />
        </nav>

        <div className="mt-auto flex flex-col gap-6 items-center">
          <ThemeToggle />
          <button 
            onClick={() => router.push('/')}
            className="w-10 h-10 flex items-center justify-center text-muted hover:text-foreground transition-all"
          >
            <HiOutlineChevronLeft className="text-2xl" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 border-b border-l border-border opacity-20 pointer-events-none"></div>

        {/* Header */}
        <header className="h-20 border-b border-border bg-background flex items-center justify-between px-10 z-20">
          <div className="flex items-center gap-6">
            <div className="h-10 w-[1px] bg-border"></div>
            <div>
              <h1 className="text-lg font-black uppercase tracking-tighter text-foreground">{repository.name}</h1>
              <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-muted">
                <span>{repository.stats.projectType || 'Standard Repo'}</span>
                <span className="opacity-30">/</span>
                <span className="opacity-70">{repository.url.replace('https://github.com/', '')}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 border border-border text-muted hover:text-foreground transition-all focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2">
              <HiOutlineShare className="text-xl" />
            </button>
            <a 
              href={repository.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-5 py-2 border border-foreground text-foreground text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-foreground hover:text-background transition-all focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2"
            >
              <HiOutlineArrowTopRightOnSquare />
              GITHUB
            </a>
            <button
              onClick={handleGenerateDocs}
              className="btn-primary py-2 px-6 text-[10px] font-black uppercase tracking-widest focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2"
            >
              RUN ANALYSIS
            </button>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-10 relative z-10 custom-scrollbar">
          {activeTab === 'overview' && (
            <div className="grid lg:grid-cols-3 gap-10">
              {/* Left Column: Summary */}
              <div className="lg:col-span-2 flex flex-col gap-10">
                <section className="border border-border p-10 bg-background">
                  <h2 className="text-xs font-black uppercase tracking-[0.3em] text-foreground mb-8 flex items-center gap-3">
                    <div className="w-1.5 h-4 bg-foreground"></div>
                    Executive Intelligence Summary
                  </h2>
                  <div className="prose max-w-none">
                    <p className="text-sm font-medium leading-loose uppercase tracking-wide opacity-80 whitespace-pre-wrap">
                      {repository.summary}
                    </p>
                  </div>
                </section>

                <div className="grid md:grid-cols-2 gap-10">
                  <section className="border border-border p-10 bg-background">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-foreground mb-10">System Composition</h3>
                    <div className="space-y-6">
                      {Object.entries(repository.languages || {}).map(([lang, count]) => {
                        const percentage = Math.min(100, ((count as number) / repository.stats.totalFiles) * 100);
                        return (
                          <div key={lang}>
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
                              <span className="text-foreground">{lang}</span>
                              <span className="text-muted">{Math.round(count as number).toLocaleString()} Files ({Math.round(percentage)}%)</span>
                            </div>
                            <div className="h-1 w-full bg-border overflow-hidden">
                              <div 
                                className="h-full bg-foreground" 
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  <section className="border border-border p-10 bg-background">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-foreground mb-10">Framework Stack</h3>
                    <div className="flex flex-wrap gap-4">
                      {repository.frameworks.map((fw) => (
                        <div key={fw} className="px-4 py-2 border border-border text-[10px] font-black uppercase tracking-widest text-foreground hover:border-foreground transition-all">
                          {fw}
                        </div>
                      ))}
                      {repository.frameworks.length === 0 && (
                        <p className="text-muted text-[10px] font-black uppercase tracking-widest">Minimalist Stack.</p>
                      )}
                    </div>
                  </section>
                </div>
              </div>

              {/* Right Column: Stats & Metadata */}
              <div className="flex flex-col gap-10">
                <section className="border border-border p-10 bg-background">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-foreground mb-10">Technical Vitality</h3>
                  <div className="grid grid-cols-1 gap-6">
                    {stats.map((stat, i) => (
                      <div key={i} className="flex items-center justify-between border-b border-border pb-4">
                        <div className="flex items-center gap-4">
                          <div className="text-xl text-muted">
                            {stat.icon}
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted">{stat.label}</span>
                        </div>
                        <span className="text-sm font-black text-foreground">{stat.value}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="border border-border p-10 bg-background">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-foreground mb-10">Cloud Context</h3>
                  <div className="space-y-6">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                      <span className="text-muted">Main Branch</span>
                      <span className="text-foreground">{repository.metadata?.defaultBranch || 'main'}</span>
                    </div>
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                      <span className="text-muted">Stars</span>
                      <span className="text-foreground">{repository.metadata?.stars?.toLocaleString() || 0}</span>
                    </div>
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                      <span className="text-muted">Forks</span>
                      <span className="text-foreground">{repository.metadata?.forks?.toLocaleString() || 0}</span>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          )}

          {activeTab === 'files' && (
            <div className="grid lg:grid-cols-4 gap-10 h-full min-h-[600px]">
              <div className="lg:col-span-1 border border-border bg-background overflow-hidden flex flex-col">
                <div className="p-6 border-b border-border bg-surface">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-foreground flex items-center gap-3">
                    <HiOutlineFolder />
                    Exploration
                  </h3>
                </div>
                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                  {repository.structure && (
                    <FileExplorer
                      structure={{
                        name: repository.name,
                        path: '/',
                        type: 'directory',
                        children: repository.structure,
                      }}
                      onFileSelect={handleFileSelect}
                      selectedFile={selectedFile}
                    />
                  )}
                </div>
              </div>
              <div className="lg:col-span-3 flex flex-col gap-10">
                {selectedFile ? (
                  <div className="space-y-10">
                    <div className="border border-border shadow-xl">
                      <CodeViewer
                        content={fileContent}
                        language={selectedFile.extension?.slice(1) || 'text'}
                        filename={selectedFile.name}
                        onExplain={handleExplainFile}
                        onGenerateTests={handleGenerateTests}
                      />
                    </div>
                    {explanation && (
                      <div className="animate-fade-in">
                        <ExplanationPanel explanation={explanation} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-border p-24 text-center flex flex-col items-center justify-center h-full">
                    <div className="w-16 h-16 border border-border flex items-center justify-center mb-8">
                      <HiOutlineDocumentText className="text-3xl text-muted" />
                    </div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-foreground mb-4">Pending Input</h3>
                    <p className="text-muted text-[10px] font-bold uppercase tracking-widest max-w-xs leading-relaxed opacity-60">
                      Select a technical resource from the exploration panel to begin deep analysis.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="animate-fade-in">
              <DocumentationPanel documentation={documentation} onGenerate={handleGenerateDocs} />
            </div>
          )}

          {activeTab === 'tests' && (
            <div className="animate-fade-in">
              <TestsPanel tests={tests} selectedFile={selectedFile} onGenerate={handleGenerateTests} />
            </div>
          )}

          {activeTab === 'risks' && (
            <div className="animate-fade-in">
              <RisksPanel risks={risks} onAnalyze={handleAnalyzeRisks} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function NavIcon({ icon, active, onClick, label }: { icon: React.ReactNode; active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`w-12 h-12 flex items-center justify-center transition-all duration-200 relative group border focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2 ${
        active 
          ? 'bg-foreground text-background border-foreground shadow-lg' 
          : 'text-muted hover:text-foreground border-transparent hover:border-border'
      }`}
    >
      <span className="text-xl">{icon}</span>
      <div className="absolute left-16 px-4 py-2 bg-foreground text-background text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
        {label}
      </div>
      {active && (
        <div className="absolute left-0 w-1 h-6 bg-background"></div>
      )}
    </button>
  );
}
