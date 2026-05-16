'use client';

import { useState } from 'react';
import type { RiskReport } from '@/shared/types';
import { 
  HiOutlineShieldExclamation, 
  HiOutlineFire, 
  HiOutlineExclamationTriangle,
  HiOutlineInformationCircle,
  HiOutlineBugAnt,
  HiOutlineBolt,
  HiOutlineLockClosed,
  HiOutlineWrenchScrewdriver,
  HiOutlineArrowPath,
  HiOutlineLightBulb
} from 'react-icons/hi2';

interface RisksPanelProps {
  risks: RiskReport | null;
  onAnalyze: () => void;
}

export default function RisksPanel({ risks, onAnalyze }: RisksPanelProps) {
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'critical' | 'high' | 'medium' | 'low'>('all');

  const handleAnalyze = async () => {
    setLoading(true);
    await onAnalyze();
    setLoading(false);
  };

  if (!risks) {
    return (
      <div className="border-2 border-dashed border-border p-20 text-center bg-background transition-colors duration-300">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 border border-foreground flex items-center justify-center mx-auto mb-10">
            <HiOutlineShieldExclamation className="text-3xl text-foreground" />
          </div>
          <h3 className="text-xl font-black uppercase tracking-tighter mb-4 text-foreground">Risk Assessment Pending</h3>
          <p className="text-muted text-[10px] font-bold uppercase tracking-[0.2em] mb-12 leading-loose opacity-70">
            Execute a deep vulnerability scan to identify security flaws, logic risks, and performance bottlenecks within the codebase.
          </p>
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="btn-primary w-full max-w-[320px] mx-auto flex items-center justify-center gap-3 py-4"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin"></div>
            ) : (
              <>
                <HiOutlineShieldExclamation />
                <span className="text-xs font-black uppercase tracking-widest">Execute Scan</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  const filteredRisks = filter === 'all'
    ? risks.risks
    : risks.risks.filter(r => r.severity === filter);

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 bg-border border border-border">
        <SummaryCard
          label="TOTAL"
          value={risks.summary.total}
          icon={<HiOutlineShieldExclamation />}
          active={filter === 'all'}
          onClick={() => setFilter('all')}
        />
        <SummaryCard
          label="CRITICAL"
          value={risks.summary.critical}
          icon={<HiOutlineFire />}
          active={filter === 'critical'}
          onClick={() => setFilter('critical')}
        />
        <SummaryCard
          label="HIGH"
          value={risks.summary.high}
          icon={<HiOutlineExclamationTriangle />}
          active={filter === 'high'}
          onClick={() => setFilter('high')}
        />
        <SummaryCard
          label="MEDIUM"
          value={risks.summary.medium}
          icon={<HiOutlineInformationCircle />}
          active={filter === 'medium'}
          onClick={() => setFilter('medium')}
        />
        <SummaryCard
          label="LOW"
          value={risks.summary.low}
          icon={<HiOutlineBugAnt />}
          active={filter === 'low'}
          onClick={() => setFilter('low')}
        />
      </div>

      {/* Risk List */}
      <div className="border border-border bg-background shadow-2xl overflow-hidden transition-colors duration-300">
        <div className="flex items-center justify-between px-10 py-6 border-b border-border bg-surface">
          <h3 className="text-xs font-black uppercase tracking-widest text-foreground">
            {filter === 'all' ? 'Vulnerability Registry' : `${filter} SEVERITY FINDINGS`}
          </h3>
          <span className="text-[10px] font-black text-muted border border-border px-3 py-1">
            {filteredRisks.length} FINDINGS
          </span>
        </div>

        <div className="p-10">
          {filteredRisks.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-12 h-12 border border-border flex items-center justify-center mx-auto mb-6">
                <HiOutlineShieldExclamation className="text-xl text-muted opacity-30" />
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted">No security threats detected in this sector.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {filteredRisks.map((risk) => (
                <div
                  key={risk.id}
                  className="p-8 border border-border hover:border-foreground transition-all group"
                >
                  <div className="flex items-start gap-8">
                    <div className="w-12 h-12 border border-border flex items-center justify-center text-xl flex-shrink-0 group-hover:bg-foreground group-hover:text-background transition-colors">
                      {getRiskIcon(risk.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-3 mb-3">
                            <span className={`text-[9px] px-2 py-0.5 font-black uppercase tracking-widest border ${getSeverityStyle(risk.severity)}`}>
                              {risk.severity}
                            </span>
                            <span className="text-[9px] px-2 py-0.5 border border-border text-muted font-black uppercase tracking-widest">
                              {risk.type.replace('_', ' ')}
                            </span>
                          </div>
                          <h4 className="text-sm font-black uppercase tracking-widest text-foreground">{risk.category}</h4>
                        </div>
                      </div>

                      <p className="text-xs font-medium uppercase tracking-wider text-muted mb-8 leading-loose opacity-80">{risk.description}</p>

                      <div className="flex items-center gap-6 text-[9px] font-black uppercase tracking-widest text-muted mb-8">
                        <span className="flex items-center gap-2">FILE: {risk.file}</span>
                        {risk.line && <span className="flex items-center gap-2">LINE: {risk.line}</span>}
                      </div>

                      {risk.codeSnippet && (
                        <div className="relative mb-8">
                          <div className="absolute top-0 right-0 px-3 py-1 bg-foreground text-background text-[8px] font-black uppercase tracking-widest">SNIPPET</div>
                          <pre className="bg-surface p-8 border border-border overflow-x-auto">
                            <code className="text-xs font-mono text-foreground opacity-80">{risk.codeSnippet}</code>
                          </pre>
                        </div>
                      )}

                      <div className="bg-foreground text-background p-8">
                        <div className="flex items-start gap-4">
                          <HiOutlineLightBulb className="text-xl flex-shrink-0" />
                          <div className="flex-1">
                            <div className="text-[10px] font-black uppercase tracking-[0.2em] mb-3">Remediation Protocol</div>
                            <p className="text-[11px] font-black uppercase tracking-widest leading-relaxed">{risk.suggestion}</p>
                            {risk.impact && (
                              <div className="mt-4 flex items-center gap-3 pt-4 border-t border-background/20">
                                <span className="text-[9px] font-black uppercase tracking-widest opacity-60 text-background">Impact:</span>
                                <span className="text-[9px] font-black uppercase tracking-widest text-background">{risk.impact}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reanalyze Button */}
      <div className="flex justify-center">
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="flex items-center gap-3 px-8 py-3 border border-border text-muted hover:text-foreground hover:border-foreground text-[10px] font-black uppercase tracking-widest transition-all"
        >
          <HiOutlineArrowPath className={loading ? 'animate-spin' : ''} />
          <span>{loading ? 'RE-SCANNING...' : 'EXECUTE FULL SECURITY RE-SCAN'}</span>
        </button>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon,
  active,
  onClick
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-8 transition-all duration-200 ${
        active 
          ? 'bg-foreground text-background' 
          : 'bg-background text-muted hover:bg-surface hover:text-foreground'
      }`}
    >
      <div className="text-2xl mb-4">
        {icon}
      </div>
      <div className="text-2xl font-black mb-1">{value}</div>
      <div className="text-[9px] font-black uppercase tracking-[0.2em]">{label}</div>
    </button>
  );
}

function getRiskIcon(type: string): React.ReactNode {
  switch (type) {
    case 'security': return <HiOutlineLockClosed />;
    case 'performance': return <HiOutlineBolt />;
    case 'maintainability': return <HiOutlineWrenchScrewdriver />;
    case 'code_quality': return <HiOutlineBugAnt />;
    default: return <HiOutlineShieldExclamation />;
  }
}

function getSeverityStyle(severity: string): string {
  switch (severity) {
    case 'critical': return 'border-foreground bg-foreground text-background';
    case 'high': return 'border-foreground text-foreground';
    default: return 'border-border text-muted';
  }
}
