'use client';

import { useState } from 'react';
import type { TestSuite, FileNode } from '@/shared/types';
import { 
  HiOutlineBeaker, 
  HiOutlineCheckCircle, 
  HiOutlineXCircle, 
  HiOutlineExclamationCircle,
  HiOutlineClipboardDocument,
  HiOutlineArrowPath,
  HiOutlineCodeBracket,
  HiOutlineDocumentPlus
} from 'react-icons/hi2';

interface TestsPanelProps {
  tests: TestSuite | null;
  selectedFile: FileNode | null;
  onGenerate: () => void;
}

export default function TestsPanel({ tests, selectedFile, onGenerate }: TestsPanelProps) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    await onGenerate();
    setLoading(false);
  };

  const handleCopy = () => {
    if (!tests) return;
    navigator.clipboard.writeText(tests.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!tests) {
    return (
      <div className="border-2 border-dashed border-border p-20 text-center bg-background transition-colors duration-300">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 border border-foreground flex items-center justify-center mx-auto mb-10">
            <HiOutlineBeaker className="text-3xl text-foreground" />
          </div>
          <h3 className="text-xl font-black uppercase tracking-tighter mb-4 text-foreground">Unit Test Synthesis Pending</h3>
          <p className="text-muted text-[10px] font-bold uppercase tracking-[0.2em] mb-12 leading-loose opacity-70">
            {selectedFile
              ? `Initialize test generation for ${selectedFile.name.toUpperCase()} to produce a high-coverage engineering test suite.`
              : 'Select a technical resource from the exploration panel to generate automated quality assurance tests.'}
          </p>
          {selectedFile && (
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="btn-primary w-full max-w-[320px] mx-auto flex items-center justify-center gap-3 py-4"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin"></div>
              ) : (
                <>
                  <HiOutlineDocumentPlus />
                  <span className="text-xs font-black uppercase tracking-widest">Synthesize Suite</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header Info */}
      <div className="border border-border p-8 bg-surface flex flex-wrap items-center justify-between gap-6 transition-colors duration-300">
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 bg-foreground flex items-center justify-center">
            <HiOutlineBeaker className="text-background text-2xl" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-tighter text-foreground">TEST SUITE: {tests.filePath.split('/').pop()?.toUpperCase()}</h3>
            <div className="flex items-center gap-3 text-[10px] font-black text-muted uppercase tracking-widest">
              <span>{tests.framework} ENGINE</span>
              <span className="opacity-30">|</span>
              <span className="text-foreground">{tests.tests.length} TEST CASES</span>
            </div>
          </div>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-3 px-8 py-3 border border-foreground bg-foreground text-background text-[10px] font-black uppercase tracking-widest hover:bg-background hover:text-foreground transition-all"
        >
          <HiOutlineClipboardDocument className={copied ? 'opacity-50' : ''} />
          <span>{copied ? 'TRANSFERRED' : 'COPY TEST CODE'}</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Test Case Breakdown */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 mb-6">
            <HiOutlineCheckCircle className="text-foreground" />
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground">Operational Scenarios</h4>
          </div>
          <div className="space-y-6 max-h-[650px] overflow-y-auto custom-scrollbar pr-4">
            {tests.tests.map((test, index) => (
              <div
                key={index}
                className="p-8 border border-border bg-background hover:border-foreground transition-all"
              >
                <div className="flex items-start gap-6">
                  <div className="text-2xl mt-1 text-foreground">{getTestTypeIcon(test.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-4">
                      <h5 className="font-black text-foreground text-[11px] uppercase tracking-widest truncate">{test.name}</h5>
                      <span className="text-[8px] px-2 py-0.5 border border-border text-muted font-black uppercase tracking-tighter">
                        {test.type}
                      </span>
                    </div>
                    <div className="grid gap-4">
                      <div className="bg-surface p-4 border border-border">
                        <span className="text-[8px] font-black text-muted uppercase tracking-widest block mb-2 opacity-60">Input Vector</span>
                        <code className="text-[10px] text-foreground block whitespace-pre-wrap font-mono uppercase tracking-wider leading-relaxed">
                          {typeof test.input === 'string' ? test.input : JSON.stringify(test.input, null, 2)}
                        </code>
                      </div>
                      <div className="bg-foreground text-background p-4">
                        <span className="text-[8px] font-black uppercase tracking-widest block mb-2 opacity-60">Assert Expected</span>
                        <code className="text-[10px] block whitespace-pre-wrap font-mono uppercase tracking-wider leading-relaxed">
                          {typeof test.expected === 'string' ? test.expected : JSON.stringify(test.expected, null, 2)}
                        </code>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Code View */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 mb-6">
            <HiOutlineCodeBracket className="text-foreground" />
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground">Implementation</h4>
          </div>
          <div className="border border-border bg-background overflow-hidden shadow-2xl h-[650px] flex flex-col transition-colors duration-300">
            <div className="px-8 py-4 bg-surface border-b border-border flex items-center justify-between">
              <span className="text-[9px] font-black uppercase tracking-widest text-muted">{tests.filePath.split('/').pop()?.replace(/\.(ts|js|tsx|jsx)$/, '.test.$1').toUpperCase()}</span>
              <div className="flex gap-2">
                <div className="w-2 h-2 bg-foreground/10"></div>
                <div className="w-2 h-2 bg-foreground/10"></div>
                <div className="w-2 h-2 bg-foreground/10"></div>
              </div>
            </div>
            <pre className="flex-1 bg-background p-8 overflow-auto custom-scrollbar">
              <code className="text-[11px] text-foreground font-mono leading-loose whitespace-pre uppercase tracking-wider opacity-80">{tests.code}</code>
            </pre>
          </div>
        </section>
      </div>

      {/* Footer Action */}
      <div className="flex justify-center pt-10">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="flex items-center gap-3 px-10 py-4 border border-border text-muted hover:text-foreground hover:border-foreground text-[10px] font-black uppercase tracking-widest transition-all"
        >
          <HiOutlineArrowPath className={loading ? 'animate-spin' : ''} />
          <span>{loading ? 'SYNTHESIZING...' : 'REGENERATE ENTIRE TEST SUITE'}</span>
        </button>
      </div>
    </div>
  );
}

function getTestTypeIcon(type: string): React.ReactNode {
  switch (type) {
    case 'positive': return <HiOutlineCheckCircle />;
    case 'negative': return <HiOutlineXCircle />;
    case 'edge': return <HiOutlineExclamationCircle />;
    default: return <HiOutlineBeaker />;
  }
}
