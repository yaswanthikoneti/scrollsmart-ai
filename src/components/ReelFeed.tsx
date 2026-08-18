import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Heart,
  MessageCircle,
  Share2,
  ChevronRight,
  ChevronLeft,
  FastForward,
  Info,
  CheckCircle2,
  Flame,
  Code,
  Laptop,
  Trophy,
  Smartphone,
  Cpu,
  Layers,
  Sparkles,
} from 'lucide-react';
import { SeedWatchItem } from '../types.js';

interface ReelFeedProps {
  sequence: SeedWatchItem[];
  currentIndex: number;
  onSelectIndex: (idx: number) => void;
  onWatchReel: (reel: SeedWatchItem, watchPct: number) => void;
  isProcessing: boolean;
}

export const ReelFeed: React.FC<ReelFeedProps> = ({
  sequence,
  currentIndex,
  onSelectIndex,
  onWatchReel,
  isProcessing,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [liked, setLiked] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);

  const currentReel = sequence[currentIndex] || sequence[0];

  // Reset local state on item switch
  useEffect(() => {
    setLiked(false);
    setProgress(0);
    setIsPlaying(true);
  }, [currentIndex]);

  // Simulate progress bar playback animation
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 0;
        return prev + 1.2;
      });
    }, 150);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const getThemeVisual = (theme?: string) => {
    switch (theme) {
      case 'code':
        return {
          bg: 'from-amber-950/40 via-zinc-900 to-zinc-950',
          accent: 'text-amber-400',
          icon: <Code className="w-8 h-8 text-amber-400" />,
        };
      case 'lifestyle':
        return {
          bg: 'from-pink-950/40 via-purple-950/30 to-zinc-950',
          accent: 'text-pink-400',
          icon: <Sparkles className="w-8 h-8 text-pink-400" />,
        };
      case 'hardware':
        return {
          bg: 'from-blue-950/40 via-cyan-950/30 to-zinc-950',
          accent: 'text-cyan-400',
          icon: <Laptop className="w-8 h-8 text-cyan-400" />,
        };
      case 'sports':
        return {
          bg: 'from-emerald-950/40 via-zinc-900 to-zinc-950',
          accent: 'text-emerald-400',
          icon: <Trophy className="w-8 h-8 text-emerald-400" />,
        };
      case 'mobile':
        return {
          bg: 'from-violet-950/40 via-indigo-950/30 to-zinc-950',
          accent: 'text-violet-400',
          icon: <Smartphone className="w-8 h-8 text-violet-400" />,
        };
      case 'system':
        return {
          bg: 'from-orange-950/40 via-zinc-900 to-zinc-950',
          accent: 'text-orange-400',
          icon: <Layers className="w-8 h-8 text-orange-400" />,
        };
      case 'lowlevel':
        return {
          bg: 'from-red-950/40 via-zinc-900 to-zinc-950',
          accent: 'text-red-400',
          icon: <Cpu className="w-8 h-8 text-red-400" />,
        };
      default:
        return {
          bg: 'from-purple-950/40 via-zinc-900 to-zinc-950',
          accent: 'text-purple-400',
          icon: <Flame className="w-8 h-8 text-purple-400" />,
        };
    }
  };

  const themeConfig = getThemeVisual(currentReel?.visualTheme);

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Sequence Stepper Header */}
      <div className="flex items-center justify-between bg-zinc-900/90 border border-zinc-800 rounded-xl px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Demo Script:</span>
          <span className="text-xs font-bold text-white bg-zinc-800 px-2 py-0.5 rounded-md">
            Item {currentIndex + 1} of {sequence.length}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onSelectIndex(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0 || isProcessing}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent"
            title="Previous Reel"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Mini dots */}
          <div className="flex items-center gap-1 px-1">
            {sequence.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => onSelectIndex(idx)}
                disabled={isProcessing}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  idx === currentIndex
                    ? 'w-6 bg-purple-500 shadow-sm shadow-purple-500/50'
                    : 'bg-zinc-700 hover:bg-zinc-600'
                }`}
                title={`Item ${idx + 1}: ${item.title}`}
              />
            ))}
          </div>

          <button
            onClick={() => onSelectIndex(Math.min(sequence.length - 1, currentIndex + 1))}
            disabled={currentIndex === sequence.length - 1 || isProcessing}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent"
            title="Next Reel"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Vertical Reel Player Container */}
      <div className="relative w-full aspect-[9/16] max-h-[560px] bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between select-none">
        {/* Background Visual Texture */}
        <div className={`absolute inset-0 bg-gradient-to-b ${themeConfig.bg} opacity-90`} />
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        {/* Top Overlay: Format Pill & Audio */}
        <div className="relative z-10 p-4 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/40 to-transparent">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider bg-black/60 backdrop-blur-md border border-white/10 rounded-full text-zinc-200 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              {currentReel.format}
            </span>
            <span className="text-xs text-zinc-400 font-mono">
              {currentReel.duration || 30}s
            </span>
          </div>

          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-zinc-300 hover:text-white transition-colors"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Center Animated Icon Visual */}
        <div
          className="relative z-10 flex-1 flex flex-col items-center justify-center cursor-pointer"
          onClick={() => setIsPlaying(!isPlaying)}
        >
          <div className="w-24 h-24 rounded-3xl bg-zinc-900/60 backdrop-blur-md border border-white/10 flex items-center justify-center shadow-inner relative group">
            {themeConfig.icon}
            {!isPlaying && (
              <div className="absolute inset-0 bg-black/60 rounded-3xl flex items-center justify-center">
                <Play className="w-8 h-8 text-white fill-white" />
              </div>
            )}
          </div>

          {/* Sound wave simulation */}
          {isPlaying && (
            <div className="flex items-center gap-1 mt-4">
              {[40, 70, 90, 60, 30, 80, 50, 95, 45].map((h, i) => (
                <div
                  key={i}
                  className="w-1 bg-purple-400/70 rounded-full animate-pulse"
                  style={{
                    height: `${(h * 0.25).toFixed(0)}px`,
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Interaction Sidebar */}
        <div className="absolute right-3 bottom-24 z-20 flex flex-col items-center gap-4 text-white">
          {/* Like */}
          <button
            onClick={() => setLiked(!liked)}
            className="flex flex-col items-center gap-1 group"
          >
            <div
              className={`p-2.5 rounded-full backdrop-blur-md transition-all ${
                liked
                  ? 'bg-rose-500/30 text-rose-400 border border-rose-500/40 scale-110'
                  : 'bg-black/50 text-zinc-300 border border-white/10 group-hover:text-white'
              }`}
            >
              <Heart className={`w-5 h-5 ${liked ? 'fill-rose-400' : ''}`} />
            </div>
            <span className="text-[11px] font-medium text-zinc-300">
              {currentReel.simulatedStats?.likes || '45K'}
            </span>
          </button>

          {/* Comments */}
          <div className="flex flex-col items-center gap-1">
            <div className="p-2.5 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-zinc-300">
              <MessageCircle className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-medium text-zinc-300">
              {currentReel.simulatedStats?.comments || '1.2K'}
            </span>
          </div>

          {/* Share */}
          <div className="flex flex-col items-center gap-1">
            <div className="p-2.5 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-zinc-300">
              <Share2 className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Bottom Content Info & Title */}
        <div className="relative z-10 p-4 bg-gradient-to-t from-black via-black/80 to-transparent">
          {/* Creator tag */}
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-[10px] font-bold text-white">
              {(currentReel.creator || '@user')[1]?.toUpperCase() || 'U'}
            </div>
            <span className="text-xs font-semibold text-zinc-200">
              {currentReel.creator || '@creator'}
            </span>
          </div>

          {/* Reel Title */}
          <h3 className="text-base font-bold text-white tracking-tight leading-snug mb-1">
            {currentReel.title}
          </h3>

          {/* Caption */}
          <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed mb-2 font-normal">
            {currentReel.caption}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {(currentReel.tags || []).map((t, i) => (
              <span
                key={i}
                className="text-[10px] font-medium px-2 py-0.5 bg-white/10 rounded-md text-zinc-200"
              >
                #{t}
              </span>
            ))}
          </div>

          {/* Playback Scrub Line */}
          <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden mb-1">
            <div
              className="h-full bg-purple-500 transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Trap Case Benchmark Context Banner */}
      {currentReel.demoTrapRole && (
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-purple-300">
                Trap Case Objective:
              </span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed font-normal">
              {currentReel.demoTrapRole}
            </p>
            <p className="text-[11px] text-zinc-500 italic">
              Expected Insight: {currentReel.expectedInsight}
            </p>
          </div>
        </div>
      )}

      {/* Watch Completion / Feedback Trigger Buttons */}
      <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-3 space-y-2">
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">
          Trigger Agent Watch Event:
        </span>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => onWatchReel(currentReel, 1.0)}
            disabled={isProcessing}
            className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 bg-gradient-to-b from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg font-medium text-xs shadow-md shadow-purple-900/30 transition-all disabled:opacity-50"
          >
            <div className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Full Watch</span>
            </div>
            <span className="text-[10px] text-purple-200 font-normal">100% (High signal)</span>
          </button>

          <button
            onClick={() => onWatchReel(currentReel, 0.5)}
            disabled={isProcessing}
            className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg font-medium text-xs border border-zinc-700 transition-all disabled:opacity-50"
          >
            <div className="flex items-center gap-1">
              <Play className="w-3.5 h-3.5 text-zinc-400" />
              <span>Halfway</span>
            </div>
            <span className="text-[10px] text-zinc-400 font-normal">50% (Moderate)</span>
          </button>

          <button
            onClick={() => onWatchReel(currentReel, 0.1)}
            disabled={isProcessing}
            className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg font-medium text-xs border border-zinc-700 transition-all disabled:opacity-50"
          >
            <div className="flex items-center gap-1">
              <FastForward className="w-3.5 h-3.5 text-zinc-400" />
              <span>Quick Skip</span>
            </div>
            <span className="text-[10px] text-zinc-400 font-normal">10% (Dampen)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
