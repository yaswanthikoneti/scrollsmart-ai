import React from 'react';
import { ShieldAlert, ShieldCheck, ArrowRight, AlertTriangle } from 'lucide-react';
import { CriticDecision } from '../types.js';

interface HypeRejectionTraceProps {
  rejections: CriticDecision[];
  approvedTitle: string;
  hypeFilterBypassed: boolean;
}

export const HypeRejectionTrace: React.FC<HypeRejectionTraceProps> = ({
  rejections,
  approvedTitle,
  hypeFilterBypassed,
}) => {
  if (rejections.length === 0) {
    return (
      <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-3 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-emerald-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Hype Filter: Top MMR candidate approved by CS student critic on 1st attempt.</span>
        </div>
        <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
          0 Rejections
        </span>
      </div>
    );
  }

  return (
    <div className="bg-rose-950/20 border border-rose-500/30 rounded-xl p-3.5 space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-rose-300 font-semibold text-xs">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 animate-pulse" />
          <span>Stage 4 Adversarial Critic: {rejections.length} Candidate(s) Rejected</span>
        </div>
        <span className="text-[10px] uppercase font-mono font-bold bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-500/30">
          Hype Screened
        </span>
      </div>

      {/* List of Rejected Candidates */}
      <div className="space-y-1.5">
        {rejections.map((rej, idx) => (
          <div
            key={idx}
            className="bg-zinc-950/70 border border-rose-500/20 rounded-lg p-2 text-xs space-y-1"
          >
            <div className="flex items-start gap-1.5 text-rose-200 font-medium">
              <span className="text-rose-400 font-mono text-[11px]">🚫 rejected:</span>
              <span className="line-through text-zinc-300 font-normal">"{rej.candidate.title}"</span>
            </div>
            <p className="text-[11px] text-zinc-400 pl-4 italic">
              — {rej.reason}
            </p>
          </div>
        ))}
      </div>

      {/* Transition to Approved candidate */}
      <div className="pt-1 flex items-center gap-2 text-xs text-emerald-300">
        <ArrowRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span className="font-medium">
          {hypeFilterBypassed ? 'Bypassed to highest scoring substantive pick:' : 'Replaced with verified non-hype explainer:'}
        </span>
        <span className="text-white font-semibold truncate">"{approvedTitle}"</span>
      </div>
    </div>
  );
};
