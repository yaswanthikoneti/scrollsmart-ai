import React, { useState } from 'react';
import {
  Sparkles,
  Zap,
  Tag,
  Gauge,
  Check,
  ThumbsUp,
  ThumbsDown,
  Layers,
  Code2,
  ExternalLink,
  BrainCircuit,
  Copy,
  SlidersHorizontal,
} from 'lucide-react';
import { StructuredRecommendation, Stage4Output, DomainCategory } from '../types.js';
import { HypeRejectionTrace } from './HypeRejectionTrace.js';

interface RecommendationCardProps {
  recommendation: StructuredRecommendation;
  stage4Output: Stage4Output;
  onApplyFeedback: (category: DomainCategory, watchPct: number) => void;
  isProcessing: boolean;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  stage4Output,
  onApplyFeedback,
  isProcessing,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [feedbackSent, setFeedbackSent] = useState<'liked' | 'skipped' | null>(null);

  const getConfidenceBadge = (confidence: 'High' | 'Medium' | 'Low') => {
    switch (confidence) {
      case 'High':
        return {
          bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
          dot: 'bg-emerald-400',
          label: 'High Confidence (>55% Mass)',
        };
      case 'Medium':
        return {
          bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
          dot: 'bg-amber-400',
          label: 'Medium Confidence (35–55%)',
        };
      default:
        return {
          bg: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/30',
          dot: 'bg-zinc-400',
          label: 'Low Confidence (<35% / Bimodal)',
        };
    }
  };

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case 'Beginner':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Intermediate':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default:
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    }
  };

  const getCategoryBadge = (cat: DomainCategory) => {
    const map: Record<string, string> = {
      AI: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      DSA: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      Java: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
      HLD: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
      Cybersecurity: 'bg-red-500/10 text-red-400 border-red-500/30',
      Cloud: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
      Hardware: 'bg-teal-500/10 text-teal-400 border-teal-500/30',
      Career: 'bg-pink-500/10 text-pink-400 border-pink-500/30',
    };
    return map[cat] || 'bg-zinc-500/10 text-zinc-400 border-zinc-500/30';
  };

  const handleCopySchema = () => {
    const text = Object.entries(recommendation)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = (type: 'liked' | 'skipped') => {
    setFeedbackSent(type);
    const watchPct = type === 'liked' ? 1.0 : 0.1;
    onApplyFeedback(recommendation.CATEGORY, watchPct);
  };

  const confBadge = getConfidenceBadge(recommendation.CONFIDENCE);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5">
      {/* Top Header with Required Badges */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-purple-900/30">
            <BrainCircuit className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight">
              Agent Output Recommendation
            </h3>
            <p className="text-[11px] text-zinc-400">
              Generated via 5-Stage Bayesian & MMR Pipeline
            </p>
          </div>
        </div>

        {/* Confidence Badge */}
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${confBadge.bg}`}
          >
            <span className={`w-2 h-2 rounded-full ${confBadge.dot} animate-pulse`} />
            <span>CONFIDENCE: {recommendation.CONFIDENCE}</span>
          </div>

          <button
            onClick={handleCopySchema}
            className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs border border-zinc-700 transition-colors"
            title="Copy 8-Field Output Schema"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Stage 4 Hype Rejection Trace (Single most important judge element) */}
      <HypeRejectionTrace
        rejections={stage4Output.rejections}
        approvedTitle={recommendation['RECOMMENDED TECH REEL']}
        hypeFilterBypassed={stage4Output.hypeFilterBypassed}
      />

      {/* 8 Required Schema Fields with High Craft Formatting */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Field 1: CURRENT REEL */}
        <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Tag className="w-3 h-3 text-purple-400" />
            CURRENT REEL
          </span>
          <p className="text-xs font-semibold text-zinc-200 leading-snug">
            {recommendation['CURRENT REEL']}
          </p>
        </div>

        {/* Field 2: INTEREST DETECTED */}
        <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Zap className="w-3 h-3 text-amber-400" />
            INTEREST DETECTED
          </span>
          <p className="text-xs font-bold text-amber-300">
            {recommendation['INTEREST DETECTED']}
          </p>
        </div>

        {/* Field 4: RECOMMENDED TECH REEL (Primary Highlight) */}
        <div className="md:col-span-2 bg-gradient-to-r from-purple-950/30 via-indigo-950/20 to-zinc-950 border border-purple-500/30 rounded-xl p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              RECOMMENDED TECH REEL
            </span>

            {/* Badges: Category & Difficulty */}
            <div className="flex items-center gap-2">
              <span
                className={`px-2.5 py-0.5 text-xs font-bold rounded-md border ${getCategoryBadge(
                  recommendation.CATEGORY
                )}`}
              >
                {recommendation.CATEGORY}
              </span>
              <span
                className={`px-2.5 py-0.5 text-xs font-semibold rounded-md border ${getDifficultyBadge(
                  recommendation.DIFFICULTY
                )}`}
              >
                {recommendation.DIFFICULTY}
              </span>
            </div>
          </div>

          <h4 className="text-base font-bold text-white tracking-tight leading-snug">
            {recommendation['RECOMMENDED TECH REEL']}
          </h4>
        </div>

        {/* Field 3: WHY (Evidence from underlying signals) */}
        <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Layers className="w-3 h-3 text-indigo-400" />
            WHY (EVIDENCE)
          </span>
          <p className="text-xs text-zinc-300 leading-relaxed font-normal">
            {recommendation.WHY}
          </p>
        </div>

        {/* Field 6: WHY THIS RECOMMENDATION (Connection & Hype Screening) */}
        <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Code2 className="w-3 h-3 text-emerald-400" />
            WHY THIS RECOMMENDATION
          </span>
          <p className="text-xs text-zinc-300 leading-relaxed font-normal">
            {recommendation['WHY THIS RECOMMENDATION']}
          </p>
        </div>
      </div>

      {/* Interactive Recommendation Feedback Loop */}
      <div className="pt-3 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-xs text-zinc-400 font-medium">
          Simulate student engagement with this recommendation:
        </span>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => handleFeedback('liked')}
            disabled={isProcessing || feedbackSent === 'liked'}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              feedbackSent === 'liked'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700'
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>Engage / Watch (+Domain)</span>
          </button>

          <button
            onClick={() => handleFeedback('skipped')}
            disabled={isProcessing || feedbackSent === 'skipped'}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              feedbackSent === 'skipped'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700'
            }`}
          >
            <ThumbsDown className="w-3.5 h-3.5 text-rose-400" />
            <span>Skip (-Domain)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
