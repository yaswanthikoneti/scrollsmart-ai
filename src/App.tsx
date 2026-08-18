import React, { useState, useEffect } from 'react';
import { Header } from './components/Header.js';
import { ReelFeed } from './components/ReelFeed.js';
import { RecommendationCard } from './components/RecommendationCard.js';
import { AgentReasoningPanel } from './components/AgentReasoningPanel.js';
import { CuratedBankModal } from './components/CuratedBankModal.js';
import { V2RoadmapModal } from './components/V2RoadmapModal.js';
import { CustomReelModal } from './components/CustomReelModal.js';
import { TrapCaseTourModal } from './components/TrapCaseTourModal.js';
import {
  SeedWatchItem,
  DomainLikelihoods,
  PosteriorState,
  PipelineExecutionLog,
  StructuredRecommendation,
  Stage4Output,
  WatchedReelInput,
  DomainCategory,
} from './types.js';
import { Sparkles, ArrowRight, Loader2, RefreshCw } from 'lucide-react';

const INITIAL_UNIFORM_POSTERIOR: DomainLikelihoods = {
  AI: 0.125,
  DSA: 0.125,
  Java: 0.125,
  HLD: 0.125,
  Cybersecurity: 0.125,
  Cloud: 0.125,
  Hardware: 0.125,
  Career: 0.125,
};

export default function App() {
  const [sessionId, setSessionId] = useState<string>('default-session');
  const [sequence, setSequence] = useState<SeedWatchItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Agent State
  const [currentPosterior, setCurrentPosterior] = useState<DomainLikelihoods>(INITIAL_UNIFORM_POSTERIOR);
  const [latestState, setLatestState] = useState<PosteriorState | null>(null);
  const [posteriorHistory, setPosteriorHistory] = useState<PosteriorState[]>([]);
  const [latestLog, setLatestLog] = useState<PipelineExecutionLog | null>(null);
  const [latestRecommendation, setLatestRecommendation] = useState<StructuredRecommendation | null>(null);
  const [latestStage4, setLatestStage4] = useState<Stage4Output | null>(null);

  // Modals
  const [isCuratedOpen, setIsCuratedOpen] = useState<boolean>(false);
  const [isRoadmapOpen, setIsRoadmapOpen] = useState<boolean>(false);
  const [isCustomOpen, setIsCustomOpen] = useState<boolean>(false);
  const [isTrapTourOpen, setIsTrapTourOpen] = useState<boolean>(false);

  // API health
  const [apiStatus, setApiStatus] = useState<{
    geminiConfigured: boolean;
    groqConfigured: boolean;
    curatedCount: number;
  } | null>(null);

  // Load initial data
  useEffect(() => {
    // 1. Health check
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        setApiStatus({
          geminiConfigured: data.geminiConfigured,
          groqConfigured: data.groqConfigured,
          curatedCount: data.curatedReelsCount,
        });
      })
      .catch((err) => console.error('Health check error:', err));

    // 2. Demo sequence
    fetch('/api/demo-sequence')
      .then((res) => res.json())
      .then((data) => {
        if (data.sequence && data.sequence.length > 0) {
          setSequence(data.sequence);
        }
      })
      .catch((err) => console.error('Demo sequence load error:', err));

    // 3. Load or init session
    fetch(`/api/session/${sessionId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.session) {
          setCurrentPosterior(data.session.posterior);
          setPosteriorHistory(data.session.posteriorHistory || []);
          if (data.session.posteriorHistory?.length > 0) {
            setLatestState(data.session.posteriorHistory[data.session.posteriorHistory.length - 1]);
          }
          if (data.session.watchHistory?.length > 0) {
            const lastLog = data.session.watchHistory[data.session.watchHistory.length - 1];
            setLatestLog(lastLog);
            setLatestRecommendation(lastLog.stage5);
            setLatestStage4(lastLog.stage4);
          }
        }
      })
      .catch((err) => console.error('Session load error:', err));
  }, [sessionId]);

  // Execute Watch Event pipeline
  const handleWatchReel = async (reelInput: WatchedReelInput, watchPct: number = 1.0) => {
    setIsProcessing(true);
    try {
      const payload = {
        reel: {
          ...reelInput,
          watchPct,
        },
      };

      const res = await fetch(`/api/session/${sessionId}/watch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const data = await res.json();
      if (data.success) {
        setCurrentPosterior(data.session.posterior);
        setPosteriorHistory(data.session.posteriorHistory);
        setLatestState(data.session.posteriorHistory[data.session.posteriorHistory.length - 1]);
        setLatestLog(data.log);
        setLatestRecommendation(data.recommendation);
        setLatestStage4(data.log.stage4);
      }
    } catch (err) {
      console.error('Error executing watch recommendation pipeline:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Feedback loop trigger
  const handleApplyFeedback = async (category: DomainCategory, watchPct: number) => {
    try {
      const res = await fetch(`/api/session/${sessionId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, watchPct }),
      });

      const data = await res.json();
      if (data.success) {
        setCurrentPosterior(data.session.posterior);
        setPosteriorHistory(data.session.posteriorHistory);
        setLatestState(data.session.posteriorHistory[data.session.posteriorHistory.length - 1]);
      }
    } catch (err) {
      console.error('Feedback error:', err);
    }
  };

  // Reset session
  const handleResetSession = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/session/${sessionId}/reset`, { method: 'POST' });
      const data = await res.json();
      if (data.session) {
        setCurrentPosterior(data.session.posterior);
        setPosteriorHistory(data.session.posteriorHistory);
        setLatestState(data.session.posteriorHistory[0]);
        setLatestLog(null);
        setLatestRecommendation(null);
        setLatestStage4(null);
        setCurrentIndex(0);
      }
    } catch (err) {
      console.error('Reset session error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans antialiased selection:bg-purple-500 selection:text-white">
      {/* Top App Header */}
      <Header
        sessionId={sessionId}
        isProcessing={isProcessing}
        onResetSession={handleResetSession}
        onOpenCuratedBank={() => setIsCuratedOpen(true)}
        onOpenRoadmap={() => setIsRoadmapOpen(true)}
        onOpenCustomReel={() => setIsCustomOpen(true)}
        onOpenTrapTour={() => setIsTrapTourOpen(true)}
        apiStatus={apiStatus}
        totalWatched={posteriorHistory.length > 0 ? posteriorHistory.length - 1 : 0}
      />

      {/* Main Two-Column Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Short-Form Reel Player Feed */}
        <section className="lg:col-span-5 flex flex-col items-center gap-4">
          <div className="w-full">
            {sequence.length > 0 ? (
              <ReelFeed
                sequence={sequence}
                currentIndex={currentIndex}
                onSelectIndex={(idx) => setCurrentIndex(idx)}
                onWatchReel={handleWatchReel}
                isProcessing={isProcessing}
              />
            ) : (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center text-xs text-zinc-500">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-purple-400" />
                Loading demo watch sequence...
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Stage 5 Recommendation Card + Bayesian Agent Reasoning Engine */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          {/* Active Processing Indicator */}
          {isProcessing && (
            <div className="bg-purple-950/40 border border-purple-500/30 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs animate-pulse">
              <div className="flex items-center gap-2.5 text-purple-300">
                <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                <span className="font-semibold">
                  Executing 5-Stage Agent Pipeline (Cognitive Tagging → Bayesian Update → MMR Retrieval → Adversarial Critic → Schema Output)...
                </span>
              </div>
            </div>
          )}

          {/* Primary Recommendation Card (Stage 5 Output) */}
          {latestRecommendation && latestStage4 ? (
            <RecommendationCard
              recommendation={latestRecommendation}
              stage4Output={latestStage4}
              onApplyFeedback={handleApplyFeedback}
              isProcessing={isProcessing}
            />
          ) : (
            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto text-purple-400">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  No Watch Event Logged Yet
                </h3>
                <p className="text-xs text-zinc-400 max-w-md mx-auto">
                  Click <strong className="text-purple-300">"Full Watch"</strong> or <strong className="text-zinc-200">"Halfway"</strong> on the left Reel player to trigger the 5-stage inference pipeline and generate your first calibrated tech recommendation.
                </p>
              </div>

              {sequence.length > 0 && (
                <button
                  onClick={() => handleWatchReel(sequence[0], 1.0)}
                  disabled={isProcessing}
                  className="mt-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold shadow-md shadow-purple-900/30 inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Start Demo with Item #1 (Java Meme)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Live Bayesian Posterior Reasoning Panel */}
          <AgentReasoningPanel
            currentPosterior={currentPosterior}
            latestState={latestState}
            history={posteriorHistory}
            latestLog={latestLog}
          />
        </section>
      </main>

      {/* Modals */}
      <CuratedBankModal
        isOpen={isCuratedOpen}
        onClose={() => setIsCuratedOpen(false)}
      />

      <V2RoadmapModal
        isOpen={isRoadmapOpen}
        onClose={() => setIsRoadmapOpen(false)}
      />

      <CustomReelModal
        isOpen={isCustomOpen}
        onClose={() => setIsCustomOpen(false)}
        onSubmit={(customReel) => {
          handleWatchReel(customReel, 1.0);
        }}
      />

      <TrapCaseTourModal
        isOpen={isTrapTourOpen}
        onClose={() => setIsTrapTourOpen(false)}
        sequence={sequence}
        onJumpToItem={(idx) => setCurrentIndex(idx)}
      />
    </div>
  );
}
