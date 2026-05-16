'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { 
  HiOutlineMagnifyingGlass, 
  HiOutlineBookOpen, 
  HiOutlineCommandLine, 
  HiOutlineShieldCheck, 
  HiOutlinePresentationChartBar, 
  HiOutlineLightBulb,
  HiOutlineArrowRight,
  HiOutlineCodeBracket
} from 'react-icons/hi2';
import ThemeToggle from '@/components/ThemeToggle';

export default function Home() {
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!url.trim()) {
      setError('Please enter a GitHub repository URL');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.analyzeRepository(url);
      
      if (response.success && response.data) {
        router.push(`/dashboard/${response.data.id}`);
      } else {
        setError('Failed to analyze repository');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to analyze repository');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background transition-colors duration-300">
      {/* Decorative Grid */}
      <div className="absolute inset-0 z-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(var(--foreground) 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>

      {/* Navigation */}
      <nav className="relative z-10 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-foreground flex items-center justify-center">
              <HiOutlineCodeBracket className="text-background text-xl" />
            </div>
            <span className="text-xl font-black tracking-tighter uppercase text-foreground">RepoMind</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-6 text-xs font-black uppercase tracking-widest text-muted">
              <a href="#" className="hover:text-foreground transition-colors">Features</a>
              <a href="#" className="hover:text-foreground transition-colors">Documentation</a>
            </div>
            <div className="h-4 w-[1px] bg-border hidden md:block"></div>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 container mx-auto px-6 pt-32 pb-32">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-block px-4 py-1 border border-foreground text-[10px] font-black uppercase tracking-[0.2em] mb-12">
            Intelligence Engine v1.0
          </div>

          {/* Title */}
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-10 leading-[0.9] text-foreground">
            UNCOVER THE <br />
            <span className="opacity-40">ARCHITECTURE.</span>
          </h1>
          
          <p className="text-lg text-muted max-w-xl mx-auto mb-16 leading-relaxed font-medium">
            High-fidelity codebase analysis for engineers who need to understand complex systems in seconds, not hours.
          </p>

          {/* Input Form */}
          <div className="max-w-2xl mx-auto mb-32">
            <form onSubmit={handleAnalyze} className="relative group">
              <div className="border-2 border-foreground p-1 bg-background">
                <div className="flex flex-col md:flex-row gap-1">
                  <div className="flex-1 flex items-center px-4 gap-3 bg-surface">
                    <HiOutlineMagnifyingGlass className="text-muted text-xl" />
                    <input
                      type="text"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="GITHUB REPOSITORY URL"
                      className="w-full bg-transparent border-none focus:ring-0 text-foreground placeholder-muted/50 py-5 font-bold text-sm tracking-widest uppercase"
                      disabled={loading}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary flex items-center justify-center gap-3 px-10 py-5"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <span className="text-xs font-black uppercase tracking-widest">Analyze</span>
                        <HiOutlineArrowRight />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
            {error && (
              <p className="mt-4 text-xs font-bold uppercase tracking-widest text-foreground bg-foreground/5 p-3 border-l-4 border-foreground">{error}</p>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-6 text-[10px] font-black uppercase tracking-widest text-muted">
              <span className="opacity-50">Quick Start:</span>
              <button onClick={() => setUrl('https://github.com/facebook/react')} className="hover:text-foreground transition-colors underline decoration-2 underline-offset-4">React</button>
              <button onClick={() => setUrl('https://github.com/tailwindlabs/tailwindcss')} className="hover:text-foreground transition-colors underline decoration-2 underline-offset-4">Tailwind</button>
              <button onClick={() => setUrl('https://github.com/microsoft/vscode')} className="hover:text-foreground transition-colors underline decoration-2 underline-offset-4">VSCode</button>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-1 text-left bg-border border border-border">
            <FeatureCard
              icon={<HiOutlinePresentationChartBar />}
              title="STRUCTURE"
              description="Full visual mapping of project architecture and design patterns."
            />
            <FeatureCard
              icon={<HiOutlineBookOpen />}
              title="DOCS"
              description="Automated README and API reference generation."
            />
            <FeatureCard
              icon={<HiOutlineLightBulb />}
              title="EXPLAIN"
              description="Context-aware AI analysis for any file or function."
            />
            <FeatureCard
              icon={<HiOutlineCommandLine />}
              title="TESTING"
              description="Rapid test suite generation for logic components."
            />
            <FeatureCard
              icon={<HiOutlineShieldCheck />}
              title="SECURITY"
              description="Automated risk and vulnerability assessment."
            />
            <FeatureCard
              icon={<HiOutlineCodeBracket />}
              title="INSIGHT"
              description="Deep inspection of interfaces and type hierarchies."
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border bg-background py-16">
        <div className="container mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-6 h-6 bg-foreground flex items-center justify-center">
              <HiOutlineCodeBracket className="text-background text-xs" />
            </div>
            <span className="text-sm font-black tracking-tighter uppercase text-foreground">RepoMind</span>
          </div>
          <p className="text-muted text-[10px] font-bold uppercase tracking-[0.3em]">
            © 2026 RepoMind Systems. No Rights Reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-background p-10 hover:bg-surface transition-colors group border-border">
      <div className="text-3xl text-foreground mb-8 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xs font-black tracking-[0.2em] text-foreground mb-4 uppercase">{title}</h3>
      <p className="text-muted text-xs leading-relaxed font-medium uppercase tracking-wider opacity-70">
        {description}
      </p>
    </div>
  );
}
