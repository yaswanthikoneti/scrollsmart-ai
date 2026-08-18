import React from 'react';
import { Sparkles, RefreshCw, Database, Compass, PlusCircle, HelpCircle, Activity } from 'lucide-react';

interface HeaderProps {
  sessionId: string;
  isProcessing: boolean;
  onResetSession: () => void;
  onOpenCuratedBank: () => void;
  onOpenRoadmap: () => void;
  onOpenCustomReel: () => void;
  onOpenTrapTour: () => void;
  apiStatus: {
    geminiConfigured: boolean;
    groqConfigured: boolean;
    curatedCount: number;
  } | null;
  totalWatched: number;
}

export const Header: React.FC<HeaderProps> = ({
  sessionId,
  isProcessing,
  onResetSession,
  onOpenCuratedBank,
  onOpenRoadmap,
  onOpenCustomReel,
  onOpenTrapTour,
  apiStatus,
  totalWatched,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800 px-4 py-3 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand & Subtitle */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-white">ScrollSmart</span>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-full">
                  AI Reel Agent
                </span>
              </div>
              <p className="text-xs text-zinc-400 hidden sm:block">
                Latent Interest Bayesian Tracking • MMR Retrieval • Adversarial Hype Filter
              </p>
            </div>
          </div>

          {/* Mobile indicator */}
          <div className="flex md:hidden items-center gap-2">
            <span className="text-xs px-2 py-1 bg-zinc-900 border border-zinc-800 rounded-md text-zinc-300">
              Watched: <strong className="text-purple-400">{totalWatched}</strong>
            </span>
          </div>
        </div>

        {/* Action Controls & Badges */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
          {/* Engine Status Badge */}
          <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 bg-zinc-900/80 border border-zinc-800 rounded-lg text-xs text-zinc-400">
            <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>LLM:</span>
            <span className="text-zinc-200 font-medium">
              {apiStatus?.geminiConfigured ? 'Gemini 3.7 / 2.5 Flash' : 'Deterministic Semantic'}
            </span>
            {apiStatus?.groqConfigured && (
              <span className="px-1.5 py-0.2 bg-zinc-800 text-zinc-400 rounded text-[10px]">
                +Groq Fallback
              </span>
            )}
          </div>

          {/* Quick Tour Button */}
          <button
            onClick={onOpenTrapTour}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 rounded-lg transition-colors"
            title="Interactive Demo Walkthrough"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Trap Case Script</span>
          </button>

          {/* Curated Bank Button */}
          <button
            onClick={onOpenCuratedBank}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors"
          >
            <Database className="w-3.5 h-3.5 text-indigo-400" />
            <span>Curated Bank ({apiStatus?.curatedCount || 30})</span>
          </button>

          {/* v2 Roadmap & Architecture */}
          <button
            onClick={onOpenRoadmap}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors"
          >
            <Compass className="w-3.5 h-3.5 text-purple-400" />
            <span>Architecture & v2</span>
          </button>

          {/* Custom Reel Input */}
          <button
            onClick={onOpenCustomReel}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>Custom Reel</span>
          </button>

          {/* Reset Session */}
          <button
            onClick={onResetSession}
            disabled={isProcessing}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-white bg-zinc-900 hover:bg-red-500/20 hover:border-red-500/30 border border-zinc-800 rounded-lg transition-colors disabled:opacity-50"
            title="Reset Bayesian posterior to uniform distribution"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
};
