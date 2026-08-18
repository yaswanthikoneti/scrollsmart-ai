import React from 'react';
import { X, HelpCircle, CheckCircle2, ArrowRight, Play, Sparkles, ShieldAlert } from 'lucide-react';
import { SeedWatchItem } from '../types.js';

interface TrapCaseTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  sequence: SeedWatchItem[];
  onJumpToItem: (index: number) => void;
}

export const TrapCaseTourModal: React.FC<TrapCaseTourModalProps> = ({
  isOpen,
  onClose,
  sequence,
  onJumpToItem,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Demo Script & The "Keyword Trap" Benchmark
              </h3>
              <p className="text-[11px] text-zinc-400">
                How ScrollSmart solves the classic recommendation trap where keywords diverge
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs text-zinc-300">
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-1.5">
            <h4 className="font-bold text-amber-300">The Problem: Naive Keyword Matching Fails</h4>
            <p className="text-zinc-400 leading-relaxed">
              If a student watches:
              <br />
              1. <em>Java Meme</em> → naive recommender suggests basic Java syntax tutorials.
              <br />
              2. <em>Startup SWE Day-in-the-Life</em> → switches to lifestyle vlogs.
              <br />
              3. <em>Linked List Interview Joke</em> → switches to intro DSA.
              <br />
              4. <em>MacBook vs ThinkPad</em> → switches to gadget ads.
              <br />
              <strong>The latent truth:</strong> The student is not shopping for laptops or learning print statements — they are an aspiring Software Engineer preparing for professional industry roles.
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">
              The 6-Step Demonstration Sequence:
            </h4>

            {sequence.map((item, idx) => (
              <div
                key={item.id}
                className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 flex items-start justify-between gap-3 hover:border-purple-500/30 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 font-bold font-mono flex items-center justify-center text-[10px]">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-white text-xs">"{item.title}"</span>
                    <span className="text-[10px] px-1.5 py-0.2 bg-zinc-800 text-zinc-400 rounded uppercase">
                      {item.format}
                    </span>
                  </div>

                  <p className="text-[11px] text-zinc-400 pl-7 leading-relaxed font-normal">
                    {item.demoTrapRole}
                  </p>
                </div>

                <button
                  onClick={() => {
                    onJumpToItem(idx);
                    onClose();
                  }}
                  className="px-2.5 py-1.5 bg-zinc-800 hover:bg-purple-600 text-zinc-200 hover:text-white rounded-lg font-medium text-[11px] transition-colors shrink-0 flex items-center gap-1"
                >
                  <Play className="w-3 h-3" />
                  <span>Test Reel</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
