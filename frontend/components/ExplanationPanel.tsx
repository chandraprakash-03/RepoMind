'use client';

import type { Explanation } from '@/shared/types';
import { 
  HiOutlineBookOpen, 
  HiOutlineBolt, 
  HiOutlineCube, 
  HiOutlineLink, 
  HiOutlineSparkles,
  HiOutlineCpuChip
} from 'react-icons/hi2';

interface ExplanationPanelProps {
  explanation: Explanation;
}

export default function ExplanationPanel({ explanation }: ExplanationPanelProps) {
  return (
    <div className="border border-foreground p-10 bg-background transition-colors duration-300">
      <div className="flex items-center gap-4 mb-10 pb-6 border-b border-border">
        <div className="w-10 h-10 bg-foreground flex items-center justify-center">
          <HiOutlineBookOpen className="text-background text-xl" />
        </div>
        <h3 className="text-xl font-black uppercase tracking-tighter text-foreground">Technical Intel Report</h3>
      </div>

      <div className="space-y-12">
        {/* Purpose */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-2 bg-foreground"></div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground">Strategic Intent</h4>
          </div>
          <div className="bg-surface p-8 border border-border">
            <p className="text-sm font-medium leading-relaxed uppercase tracking-wider opacity-80">{explanation.purpose}</p>
          </div>
        </section>

        {/* Logic */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-2 bg-foreground"></div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground">Operational Logic</h4>
          </div>
          <div className="bg-surface p-8 border-l-4 border-foreground border border-border">
            <p className="text-sm font-medium leading-relaxed uppercase tracking-wider opacity-80">{explanation.logic}</p>
          </div>
        </section>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Functions */}
          {explanation.functions && explanation.functions.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-6">
                <HiOutlineBolt className="text-lg" />
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground">Critical Functions</h4>
              </div>
              <div className="space-y-4">
                {explanation.functions.map((func, index) => (
                  <div key={index} className="p-6 border border-border hover:border-foreground transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="text-[11px] font-black uppercase tracking-widest text-foreground">{func.name}</h5>
                      {func.complexity && (
                        <span className="text-[8px] px-2 py-0.5 border border-border text-muted font-black uppercase tracking-widest">
                          CX: {func.complexity}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-4 opacity-70">{func.description}</p>
                    {func.parameters && func.parameters.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {func.parameters.map((p, i) => (
                          <span key={i} className="text-[9px] border border-border px-1.5 py-0.5 text-muted font-black">
                            {p}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Classes */}
          {explanation.classes && explanation.classes.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-6">
                <HiOutlineCube className="text-lg" />
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground">System Units</h4>
              </div>
              <div className="space-y-4">
                {explanation.classes.map((cls, index) => (
                  <div key={index} className="p-6 border border-border hover:border-foreground transition-all">
                    <h5 className="text-[11px] font-black uppercase tracking-widest text-foreground mb-2">{cls.name}</h5>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-4 opacity-70">{cls.description}</p>
                    <div className="flex gap-4">
                      <span className="text-[9px] font-black uppercase tracking-widest text-foreground">
                        {cls.methods?.length || 0} Methods
                      </span>
                      <span className="text-[9px] font-black uppercase tracking-widest text-foreground">
                        {cls.properties?.length || 0} Properties
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Dependencies */}
        {explanation.dependencies && explanation.dependencies.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-6">
              <HiOutlineLink className="text-lg" />
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground">Registry Context</h4>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {explanation.dependencies.map((dep, index) => (
                <div key={index} className="p-4 border border-border flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] font-black text-muted uppercase tracking-widest">{dep.type}</span>
                    <HiOutlineCpuChip className="text-muted text-xs" />
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-foreground">{dep.name}</div>
                  <div className="text-[9px] text-muted uppercase tracking-widest truncate opacity-60">{dep.usage}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Improvements */}
        {explanation.improvements && explanation.improvements.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-6">
              <HiOutlineSparkles className="text-lg" />
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground">Optimizations</h4>
            </div>
            <div className="space-y-4">
              {explanation.improvements.map((improvement, index) => (
                <div key={index} className="bg-foreground text-background p-6 flex items-start gap-4">
                  <div className="mt-1 w-2 h-2 bg-background flex-shrink-0"></div>
                  <p className="text-[11px] font-black uppercase tracking-widest leading-relaxed">{improvement}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
