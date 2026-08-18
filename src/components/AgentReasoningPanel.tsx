import React, { useState } from 'react';
import {
  BarChart3,
  Brain,
  Layers,
  Sparkles,
  ShieldCheck,
  Code,
  Zap,
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  HelpCircle,
  Hash,
  Binary,
  Compass,
} from 'lucide-react';
import {
  DomainLikelihoods,
  PipelineExecutionLog,
  PosteriorState,
  ALL_DOMAINS,
  DomainCategory,
} from '../types.js';

interface AgentReasoningPanelProps {
  currentPosterior: DomainLikelihoods;
  latestState: PosteriorState | null;
  history: PosteriorState[];
  latestLog: PipelineExecutionLog | null;
}

export const AgentReasoningPanel: React.FC<AgentReasoningPanelProps> = ({
  currentPosterior,
  latestState,
  history,
  latestLog,
}) => {
  const [activeTab, setActiveTab] = useState<'chart' | 'stage1' | 'stage2' | 'stage3' | 'stage4' | 'stage5' | 'history'>('chart');

  const domainColors: Record<DomainCategory, { bg: string; fill: string; text: string; border: string }> = {
    AI: { bg: 'bg-emerald-500/10', fill: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500/30' },
    DSA: { bg: 'bg-amber-500/10', fill: 'bg-amber-500', text: 'text-amber-400', border: 'border-amber-500/30' },
    Java: { bg: 'bg-orange-500/10', fill: 'bg-orange-500', text: 'text-orange-400', border: 'border-orange-500/30' },
    HLD: { bg: 'bg-indigo-500/10', fill: 'bg-indigo-500', text: 'text-indigo-400', border: 'border-indigo-500/30' },
    Cybersecurity: { bg: 'bg-red-500/10', fill: 'bg-red-500', text: 'text-red-400', border: 'border-red-500/30' },
    Cloud: { bg: 'bg-cyan-500/10', fill: 'bg-cyan-500', text: 'text-cyan-400', border: 'border-cyan-500/30' },
    Hardware: { bg: 'bg-teal-500/10', fill: 'bg-teal-500', text: 'text-teal-400', border: 'border-teal-500/30' },
    Career: { bg: 'bg-pink-500/10', fill: 'bg-pink-500', text: 'text-pink-400', border: 'border-pink-500/30' },
    Other: { bg: 'bg-zinc-500/10', fill: 'bg-zinc-500', text: 'text-zinc-400', border: 'border-zinc-500/30' },
  };

  // Sort domains by current posterior probability
  const sortedDomains = ALL_DOMAINS.filter((d) => d !== 'Other')
    .map((d) => ({ domain: d, score: currentPosterior[d] ?? 0.125 }))
    .sort((a, b) => b.score - a.score);

  const topDomain = sortedDomains[0];
  const entropy = latestState?.entropy ?? 3.0;
  const confidence = latestState?.confidence ?? 'Low';

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5">
      {/* Header with Entropy Gauge */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-900/30">
            <Brain className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight">
              Agent Cognitive Reasoning Engine
            </h3>
            <p className="text-[11px] text-zinc-400">
              Live Bayesian Posterior Distribution & 5-Stage Trace
            </p>
          </div>
        </div>

        {/* Entropy Metric */}
        <div className="flex items-center gap-3 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500 block">Posterior Entropy:</span>
            <span className="font-mono font-bold text-purple-400">{entropy.toFixed(2)} bits</span>
          </div>
          <div className="w-px h-6 bg-zinc-800" />
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500 block">Lead Domain:</span>
            <span className="font-bold text-white">{topDomain.domain} ({(topDomain.score * 100).toFixed(0)}%)</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800 text-xs font-medium">
        <button
          onClick={() => setActiveTab('chart')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'chart'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Posterior Chart</span>
        </button>

        <button
          onClick={() => setActiveTab('stage1')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'stage1'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <span className="font-mono font-bold">1</span>
          <span>Stage 1: Tagging</span>
        </button>

        <button
          onClick={() => setActiveTab('stage2')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'stage2'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <span className="font-mono font-bold">2</span>
          <span>Stage 2: Bayes</span>
        </button>

        <button
          onClick={() => setActiveTab('stage3')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'stage3'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <span className="font-mono font-bold">3</span>
          <span>Stage 3: MMR</span>
        </button>

        <button
          onClick={() => setActiveTab('stage4')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'stage4'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <span className="font-mono font-bold">4</span>
          <span>Stage 4: Critic</span>
        </button>

        <button
          onClick={() => setActiveTab('stage5')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'stage5'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <span className="font-mono font-bold">5</span>
          <span>Stage 5: Schema</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'history'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Timeline ({history.length})</span>
        </button>
      </div>

      {/* Tab Content 1: Live Bayesian Posterior Bar Chart */}
      {activeTab === 'chart' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Probability mass distribution across 8-category taxonomy:</span>
            <span className="font-mono text-zinc-500">∑ P(domain) = 1.00</span>
          </div>

          <div className="space-y-3">
            {sortedDomains.map((item) => {
              const color = domainColors[item.domain];
              const pct = (item.score * 100).toFixed(1);
              const isLead = item.domain === topDomain.domain;

              return (
                <div key={item.domain} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold ${color.text} ${isLead ? 'font-bold' : ''}`}>
                        {item.domain}
                      </span>
                      {isLead && (
                        <span className="text-[10px] px-1.5 py-0.2 bg-purple-500/20 text-purple-300 rounded font-medium">
                          Leading Interest
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-zinc-300 font-medium">{pct}%</span>
                  </div>

                  <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden p-0.5 border border-zinc-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${color.fill}`}
                      style={{ width: `${Math.max(2, item.score * 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bayesian Convergence Callout */}
          <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3 text-xs space-y-1.5">
            <div className="flex items-center gap-2 text-zinc-200 font-semibold">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Why Bayesian Update beats Keyword Matching:</span>
            </div>
            <p className="text-zinc-400 text-[11px] leading-relaxed">
              When watching a Java meme, then startup lifestyle, then interview humor, keyword matching triggers false hops (Java → Vlog → DSA). The Bayesian posterior multiplies likelihoods (P_new ∝ L × P_old), mathematically concentrating probability mass on the shared latent domain: <strong>Career / Software Engineering</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Tab Content: Stage 1 (Semantic Tagging) */}
      {activeTab === 'stage1' && (
        <div className="space-y-3 text-xs">
          {!latestLog ? (
            <p className="text-zinc-500 italic py-6 text-center">
              Trigger a Reel watch event to view Stage 1 LLM semantic tagging output.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Surface Topic:</span>
                  <span className="text-zinc-200 font-semibold">{latestLog.stage1.surface_topic}</span>
                </div>
                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Format Detected:</span>
                  <span className="text-purple-400 font-semibold uppercase">{latestLog.stage1.format}</span>
                </div>
              </div>

              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-zinc-500 block">
                  Underlying Signal (Viewer Psychology):
                </span>
                <p className="text-zinc-300 leading-relaxed">
                  "{latestLog.stage1.underlying_signal}"
                </p>
              </div>

              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-2">
                <span className="text-[10px] uppercase font-bold text-zinc-500 block">
                  Stage 1 Likelihood Vector Consumed by Bayes:
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(latestLog.stage1.domain_likelihoods).map(([d, val]) => (
                    <div key={d} className="bg-zinc-900 px-2 py-1 rounded border border-zinc-800">
                      <span className="text-[10px] text-zinc-400 block">{d}</span>
                      <span className="font-mono text-white font-bold">{(Number(val) * 100).toFixed(0)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Stage 2 (Bayesian Math) */}
      {activeTab === 'stage2' && (
        <div className="space-y-3 text-xs">
          {!latestLog ? (
            <p className="text-zinc-500 italic py-6 text-center">
              Trigger a Reel watch event to view Stage 2 Bayesian calculations.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 font-mono text-[11px] text-zinc-300 overflow-x-auto">
                <p className="text-purple-400 font-bold mb-1">// Bayesian Math Formulation</p>
                <p>P_new(D) ∝ Likelihood(D) × P_prior(D)</p>
                <p>Entropy H(P) = -∑ P(D) log2 P(D) = {latestLog.stage2.entropy.toFixed(3)} bits</p>
                <p>Confidence = {latestLog.stage2.confidence} (derived from entropy & mass concentration)</p>
              </div>

              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-2">
                <span className="text-[10px] uppercase font-bold text-zinc-500 block">
                  Prior vs Likelihood vs Posterior Transition:
                </span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {ALL_DOMAINS.filter((d) => d !== 'Other').map((d) => {
                    const prior = latestLog.stage2.prior[d] ?? 0;
                    const lk = latestLog.stage2.likelihood[d] ?? 0;
                    const post = latestLog.stage2.posterior[d] ?? 0;
                    return (
                      <div key={d} className="flex items-center justify-between text-[11px] bg-zinc-900/60 p-1.5 rounded border border-zinc-800/60">
                        <span className="font-semibold text-zinc-300 w-24">{d}</span>
                        <span className="text-zinc-400">Prior: {(prior * 100).toFixed(0)}%</span>
                        <span className="text-amber-400">× L: {(lk * 100).toFixed(0)}%</span>
                        <span className="font-bold text-purple-400 font-mono">→ {(post * 100).toFixed(0)}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Stage 3 (MMR Retrieval) */}
      {activeTab === 'stage3' && (
        <div className="space-y-3 text-xs">
          {!latestLog ? (
            <p className="text-zinc-500 italic py-6 text-center">
              Trigger a Reel watch event to inspect MMR candidate ranking.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <span className="text-[10px] uppercase font-bold text-zinc-500 block">
                  Embedding Query Representation (Top-2 Blended):
                </span>
                <p className="text-purple-300 font-mono mt-0.5">
                  "{latestLog.stage3.queryTopicBlend}"
                </p>
                <p className="text-[10px] text-zinc-500 mt-1">
                  MMR Lambda: λ = {latestLog.stage3.lambdaUsed} (70% relevance, 30% diversity novelty)
                </p>
              </div>

              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-2">
                <span className="text-[10px] uppercase font-bold text-zinc-500 block">
                  Top MMR Re-ranked Candidates:
                </span>
                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {latestLog.stage3.topMmrCandidates.map((cand) => (
                    <div
                      key={cand.reel.id}
                      className="bg-zinc-900 p-2 rounded-lg border border-zinc-800 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-zinc-200 truncate max-w-[240px]">
                          #{cand.rank} {cand.reel.title}
                        </span>
                        <span className="font-mono text-purple-400 font-bold">
                          MMR: {cand.mmrScore}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-zinc-400">
                        <span>Relevance: {cand.relevanceScore}</span>
                        <span>Novelty Penalty: {cand.noveltyPenalty}</span>
                        <span className="uppercase text-zinc-500">{cand.reel.content_type}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Stage 4 (Critic Audit Log) */}
      {activeTab === 'stage4' && (
        <div className="space-y-3 text-xs">
          {!latestLog ? (
            <p className="text-zinc-500 italic py-6 text-center">
              Trigger a Reel watch event to view Stage 4 generator-critic trace.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Persona:</span>
                  <span className="text-zinc-200 font-semibold">Skeptical CS Student Critic</span>
                </div>
                <span className="px-2 py-0.5 bg-zinc-900 text-zinc-300 rounded font-mono text-[10px]">
                  Attempts: {latestLog.stage4.totalAttempts}
                </span>
              </div>

              {latestLog.stage4.rejections.length === 0 ? (
                <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-3 text-emerald-300">
                  <div className="flex items-center gap-1.5 font-semibold mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Candidate Approved Instantly (Attempt #1)</span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    "{latestLog.stage4.selectedReel.title}" met rigorous technical standards for {latestLog.stage4.selectedReel.category}.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-rose-400 block">
                    Adversarial Rejections:
                  </span>
                  {latestLog.stage4.rejections.map((rej, i) => (
                    <div key={i} className="bg-rose-950/20 border border-rose-500/20 p-2.5 rounded-lg space-y-1">
                      <div className="flex items-center gap-1.5 text-rose-300 font-medium">
                        <XCircle className="w-3.5 h-3.5 text-rose-400" />
                        <span>Attempt #{rej.attempt}: "{rej.candidate.title}"</span>
                      </div>
                      <p className="text-[11px] text-zinc-400 pl-5">
                        {rej.reason}
                      </p>
                    </div>
                  ))}

                  <div className="bg-emerald-950/20 border border-emerald-500/20 p-2.5 rounded-lg text-emerald-300">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Final Approved Candidate:</span>
                    </div>
                    <p className="text-[11px] text-white font-medium pl-5 mt-0.5">
                      "{latestLog.stage4.selectedReel.title}"
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Stage 5 (Raw Schema) */}
      {activeTab === 'stage5' && (
        <div className="space-y-3 text-xs">
          {!latestLog ? (
            <p className="text-zinc-500 italic py-6 text-center">
              No recommendations generated yet.
            </p>
          ) : (
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 font-mono text-[11px] text-zinc-300 overflow-x-auto space-y-1">
              {Object.entries(latestLog.stage5).map(([key, val]) => (
                <div key={key} className="py-0.5">
                  <span className="text-purple-400 font-bold">{key}:</span>{' '}
                  <span className="text-zinc-200">{String(val)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Content: History Timeline */}
      {activeTab === 'history' && (
        <div className="space-y-3 text-xs">
          {history.length <= 1 ? (
            <p className="text-zinc-500 italic py-6 text-center">
              Posterior history will populate after each watch event.
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {history.map((st, i) => (
                <div
                  key={i}
                  className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 flex items-center justify-between"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">Step {st.step}</span>
                      <span className="text-[10px] px-1.5 py-0.2 bg-zinc-800 text-zinc-300 rounded">
                        Confidence: {st.confidence}
                      </span>
                    </div>
                    <p className="text-[11px] text-purple-300 font-mono">
                      Lead: {st.topDomains[0]?.domain} ({(st.topDomains[0]?.score * 100).toFixed(0)}%)
                    </p>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    H = {st.entropy.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
