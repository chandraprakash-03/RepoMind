'use client';

import { useState } from 'react';
import type { Documentation } from '@/shared/types';
import { 
  HiOutlineDocumentText, 
  HiOutlineCpuChip, 
  HiOutlineCog6Tooth, 
  HiOutlineUserGroup, 
  HiOutlineClipboardDocument,
  HiOutlineCheck,
  HiOutlineBookOpen,
  HiOutlineArrowPath
} from 'react-icons/hi2';

interface DocumentationPanelProps {
  documentation: Documentation | null;
  onGenerate: () => void;
}

export default function DocumentationPanel({ documentation, onGenerate }: DocumentationPanelProps) {
  const [activeDoc, setActiveDoc] = useState<'readme' | 'api' | 'setup' | 'contributing'>('readme');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    await onGenerate();
    setLoading(false);
  };

  const handleCopy = () => {
    const docsArray = [
      { id: 'readme', content: documentation?.readme },
      { id: 'api', content: documentation?.api },
      { id: 'setup', content: documentation?.setup },
      { id: 'contributing', content: documentation?.contributing },
    ];
    const content = docsArray.find(d => d.id === activeDoc)?.content || '';
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!documentation) {
    return (
      <div className="border-2 border-dashed border-border p-20 text-center bg-background transition-colors duration-300">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 border border-foreground flex items-center justify-center mx-auto mb-10">
            <HiOutlineBookOpen className="text-3xl text-foreground" />
          </div>
          <h3 className="text-xl font-black uppercase tracking-tighter mb-4 text-foreground">Pending Intelligence Generation</h3>
          <p className="text-muted text-[10px] font-bold uppercase tracking-[0.2em] mb-12 leading-loose opacity-70">
            Initialize the system to generate comprehensive READMEs, API specifications, and operational setup guides.
          </p>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="btn-primary w-full max-w-[320px] mx-auto flex items-center justify-center gap-3 py-4"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin"></div>
            ) : (
              <>
                <HiOutlineBookOpen />
                <span className="text-xs font-black uppercase tracking-widest">Generate Corpus</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  const docs = [
    { id: 'readme', label: 'README', icon: <HiOutlineDocumentText />, content: documentation.readme },
    { id: 'api', label: 'API Specs', icon: <HiOutlineCpuChip />, content: documentation.api },
    { id: 'setup', label: 'Operational', icon: <HiOutlineCog6Tooth />, content: documentation.setup },
    { id: 'contributing', label: 'Standards', icon: <HiOutlineUserGroup />, content: documentation.contributing },
  ] as const;

  const currentDoc = docs.find(d => d.id === activeDoc);

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Tabs */}
      <div className="flex border border-border bg-surface p-1">
        {docs.map((doc) => (
          <button
            key={doc.id}
            onClick={() => setActiveDoc(doc.id as any)}
            className={`flex-1 flex items-center justify-center gap-3 px-6 py-4 font-black text-[10px] tracking-[0.2em] uppercase transition-all ${
              activeDoc === doc.id
                ? 'bg-foreground text-background shadow-lg'
                : 'text-muted hover:text-foreground hover:bg-background/50'
            }`}
          >
            {doc.icon}
            <span>{doc.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="border border-border bg-background shadow-2xl transition-colors duration-300">
        <div className="flex items-center justify-between px-10 py-6 border-b border-border bg-surface">
          <div className="flex items-center gap-4">
            <div className="text-foreground text-xl">{currentDoc?.icon}</div>
            <h3 className="text-xs font-black uppercase tracking-widest text-foreground">{currentDoc?.label} REPORT</h3>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-3 px-6 py-2 border border-foreground text-[10px] font-black uppercase tracking-widest hover:bg-foreground hover:text-background transition-all"
          >
            {copied ? <HiOutlineCheck /> : <HiOutlineClipboardDocument />}
            <span>{copied ? 'TRANSFERRED' : 'COPY DATA'}</span>
          </button>
        </div>
        
        <div className="p-10">
          <div className="prose max-w-none">
            <div className="bg-surface border border-border p-10 font-mono text-xs uppercase tracking-wider text-foreground whitespace-pre-wrap leading-loose overflow-x-auto custom-scrollbar">
              {currentDoc?.content}
            </div>
          </div>
        </div>
      </div>

      {/* Regenerate Button */}
      <div className="flex justify-center">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="flex items-center gap-3 px-8 py-3 border border-border text-muted hover:text-foreground hover:border-foreground text-[10px] font-black uppercase tracking-widest transition-all"
        >
          <HiOutlineArrowPath className={loading ? 'animate-spin' : ''} />
          <span>{loading ? 'RE-PROCESSING...' : 'REGENERATE ENTIRE CORPUS'}</span>
        </button>
      </div>
    </div>
  );
}
