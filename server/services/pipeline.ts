import {
  WatchedReelInput,
  PipelineExecutionLog,
  SessionRecord,
  PosteriorState,
} from '../types.js';
import { analyzeWatchedReel } from './stage1_understanding.js';
import { updateBayesianPosterior } from './stage2_posterior.js';
import { retrieveCandidatesWithMMR } from './stage3_retrieval.js';
import { runHypeFilterLoop } from './stage4_hypeFilter.js';
import { formatStructuredRecommendation } from './stage5_formatter.js';

export async function runRecommendationPipeline(
  session: SessionRecord,
  watchedReel: WatchedReelInput
): Promise<{ session: SessionRecord; log: PipelineExecutionLog }> {
  // --- STAGE 1: AI Understanding (Per-Reel Semantic Tagging & Psychology) ---
  const stage1Output = await analyzeWatchedReel(watchedReel);

  // --- STAGE 2: Interest Detection (Bayesian Posterior Update) ---
  const prior = { ...session.posterior };
  const bayesResult = updateBayesianPosterior(prior, stage1Output.domain_likelihoods);

  const stepNumber = session.posteriorHistory.length + 1;
  const newPosteriorState: PosteriorState = {
    distribution: bayesResult.posterior,
    entropy: bayesResult.entropy,
    confidence: bayesResult.confidence,
    topDomains: bayesResult.topDomains,
    step: stepNumber,
    updatedAt: new Date().toISOString(),
  };

  // --- STAGE 3: Recommendation Retrieval (Vector Embedding + MMR) ---
  const retrievalResult = await retrieveCandidatesWithMMR(
    bayesResult.posterior,
    stage1Output.surface_topic,
    session.recommendedReelIds,
    0.70, // Lambda = 0.70 for MMR
    8
  );

  // --- STAGE 4: Hype Filter (Generator-Critic Adversarial Loop) ---
  const topDomainName = bayesResult.topDomains[0]?.domain || 'Career';
  const stage4Output = await runHypeFilterLoop(
    retrievalResult.topCandidates,
    topDomainName
  );

  // --- STAGE 5: Structured Output Schema Formatting ---
  const stage5Output = formatStructuredRecommendation(
    watchedReel,
    stage1Output,
    newPosteriorState,
    stage4Output
  );

  // Assemble full execution trace log
  const log: PipelineExecutionLog = {
    timestamp: new Date().toISOString(),
    watchEventId: stepNumber,
    watchedReel,
    stage1: stage1Output,
    stage2: {
      prior: bayesResult.prior,
      likelihood: bayesResult.likelihood,
      posterior: bayesResult.posterior,
      entropy: bayesResult.entropy,
      confidence: bayesResult.confidence,
      topDomains: bayesResult.topDomains.map((t) => `${t.domain} (${(t.score * 100).toFixed(1)}%)`),
    },
    stage3: {
      queryTopicBlend: retrievalResult.queryTopicBlend,
      topMmrCandidates: retrievalResult.topCandidates,
      lambdaUsed: retrievalResult.lambdaUsed,
    },
    stage4: stage4Output,
    stage5: stage5Output,
  };

  // Update session state in-place
  session.posterior = bayesResult.posterior;
  session.posteriorHistory.push(newPosteriorState);
  session.watchHistory.push(log);
  if (!session.recommendedReelIds.includes(stage4Output.selectedReel.id)) {
    session.recommendedReelIds.push(stage4Output.selectedReel.id);
  }

  return { session, log };
}
