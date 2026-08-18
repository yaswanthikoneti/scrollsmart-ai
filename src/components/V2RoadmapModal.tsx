import React from 'react';
import { X, Compass, Cpu, GitBranch, Target, Layers, Sparkles, Shield, ArrowRight } from 'lucide-react';

interface V2RoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const V2RoadmapModal: React.FC<V2RoadmapModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                ScrollSmart Architecture & v2 Roadmap
              </h3>
              <p className="text-xs text-zinc-400">
                Mathematical depth, architectural defensibility & hackathon vision
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-zinc-300">
          {/* Key Architectural Differentiators (Pitch Points) */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-purple-400" />
              1. Four Pillars of ScrollSmart
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
                <span className="font-bold text-purple-300 text-xs block">
                  A. Bayesian Posterior (Solves Keyword Trap)
                </span>
                <p className="text-zinc-400 leading-relaxed font-normal">
                  Keyword matching flips unpredictably when a student watches a Java meme, then a startup vlog, then an interview joke. Our Bayesian posterior accumulates likelihood evidence (P_new ∝ L × P_old), converging on the latent SWE career anchor.
                </p>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
                <span className="font-bold text-emerald-300 text-xs block">
                  B. Generator–Critic Adversarial Loop
                </span>
                <p className="text-zinc-400 leading-relaxed font-normal">
                  Standard recommender systems reward clickbait listicles. Our adversarial critic (role-playing a skeptical CS student) rejects superficial hype videos before recommending, providing a visible audit trace.
                </p>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
                <span className="font-bold text-amber-300 text-xs block">
                  C. MMR Diversity Re-ranking (λ = 0.70)
                </span>
                <p className="text-zinc-400 leading-relaxed font-normal">
                  Maximal Marginal Relevance penalizes candidates too similar to already recommended items in the current session, guaranteeing technical breadth rather than repetitive echo chambers.
                </p>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
                <span className="font-bold text-indigo-300 text-xs block">
                  D. Entropy-Calibrated Confidence
                </span>
                <p className="text-zinc-400 leading-relaxed font-normal">
                  Confidence is never hardcoded. It is derived from Shannon Entropy $H(P) = -\sum p_i \log_2(p_i)$ over the 8 domains. High confidence triggers only when probability mass exceeds 55%.
                </p>
              </div>
            </div>
          </div>

          {/* v2 Roadmap Items (Pitch Depth) */}
          <div className="space-y-3 pt-2">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-emerald-400" />
              2. Planned v2 Roadmap Beyond Hackathon Scope
            </h4>

            <div className="space-y-2.5">
              <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold font-mono text-xs shrink-0 mt-0.5">
                  1
                </div>
                <div className="space-y-1">
                  <span className="font-bold text-white text-xs block">
                    Identity vs Curiosity Vector Separation
                  </span>
                  <p className="text-zinc-400 leading-relaxed font-normal">
                    Decoupling what a student <em>is</em> (e.g. 3rd year CS student preparing for interviews) from what they are transiently <em>curious about</em> (e.g. Apple Silicon architecture) into two orthogonal embedding subspaces.
                  </p>
                </div>
              </div>

              <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold font-mono text-xs shrink-0 mt-0.5">
                  2
                </div>
                <div className="space-y-1">
                  <span className="font-bold text-white text-xs block">
                    ZPD (Zone of Proximal Development) Difficulty Sequencing
                  </span>
                  <p className="text-zinc-400 leading-relaxed font-normal">
                    Dynamically adjusting recommendation difficulty (Beginner → Intermediate → Advanced) from watch completion rate and skip patterns to keep the learner in their optimal cognitive flow state.
                  </p>
                </div>
              </div>

              <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold font-mono text-xs shrink-0 mt-0.5">
                  3
                </div>
                <div className="space-y-1">
                  <span className="font-bold text-white text-xs block">
                    Thompson-Sampling Multi-Armed Bandit Allocation
                  </span>
                  <p className="text-zinc-400 leading-relaxed font-normal">
                    Balancing exploration of unobserved technical disciplines with exploitation of confirmed interests using Bayesian Beta-Bernoulli distributions per domain.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
