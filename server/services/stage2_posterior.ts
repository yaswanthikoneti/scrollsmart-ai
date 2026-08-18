import { DomainLikelihoods, ALL_DOMAINS, DomainCategory } from '../types.js';

export interface BayesianUpdateResult {
  prior: DomainLikelihoods;
  likelihood: DomainLikelihoods;
  posterior: DomainLikelihoods;
  entropy: number;
  normalizedEntropy: number;
  confidence: 'High' | 'Medium' | 'Low';
  topDomains: { domain: DomainCategory; score: number }[];
  isBimodal: boolean;
}

/**
 * Returns a uniform initial prior distribution (1/8 = 0.125 each)
 */
export function getInitialPrior(): DomainLikelihoods {
  return {
    AI: 0.125,
    DSA: 0.125,
    Java: 0.125,
    HLD: 0.125,
    Cybersecurity: 0.125,
    Cloud: 0.125,
    Hardware: 0.125,
    Career: 0.125,
  };
}

/**
 * Executes a Bayesian posterior update step:
 * posterior_new[d] ∝ likelihood[d] * prior[d]
 * with Laplace smoothing to prevent zero-frequency lock-in.
 */
export function updateBayesianPosterior(
  prior: DomainLikelihoods,
  likelihood: DomainLikelihoods,
  smoothing: number = 0.02
): BayesianUpdateResult {
  const unnormalized: Record<string, number> = {};
  let totalMass = 0;

  for (const domain of ALL_DOMAINS) {
    if (domain === 'Other') continue;
    const p = Math.max(0.005, prior[domain] ?? 0.125);
    const l = Math.max(0.005, likelihood[domain] ?? 0.05);

    // Apply smoothing to ensure all domains retain nonzero probability mass
    const value = (l + smoothing) * p;
    unnormalized[domain] = value;
    totalMass += value;
  }

  const posterior: DomainLikelihoods = {
    AI: 0.125,
    DSA: 0.125,
    Java: 0.125,
    HLD: 0.125,
    Cybersecurity: 0.125,
    Cloud: 0.125,
    Hardware: 0.125,
    Career: 0.125,
  };

  for (const domain of ALL_DOMAINS) {
    if (domain === 'Other') continue;
    posterior[domain] = Number((unnormalized[domain] / totalMass).toFixed(4));
  }

  // Calculate Shannon Entropy: H = -sum(p * log2(p))
  let entropy = 0;
  for (const domain of ALL_DOMAINS) {
    if (domain === 'Other') continue;
    const p = posterior[domain];
    if (p > 0.0001) {
      entropy -= p * Math.log2(p);
    }
  }

  const maxEntropy = Math.log2(8); // 3.0 bits for 8 uniform categories
  const normalizedEntropy = Math.min(1.0, Math.max(0.0, entropy / maxEntropy));

  // Sort domains by posterior mass
  const sortedDomains = ALL_DOMAINS.filter((d) => d !== 'Other')
    .map((d) => ({ domain: d, score: posterior[d] }))
    .sort((a, b) => b.score - a.score);

  const top1 = sortedDomains[0];
  const top2 = sortedDomains[1];
  const isBimodal = top1.score - top2.score < 0.05 && top1.score > 0.25;

  // Calibrate confidence level based on posterior mass & entropy
  let confidence: 'High' | 'Medium' | 'Low' = 'Low';
  if (top1.score > 0.55) {
    confidence = 'High';
  } else if (top1.score >= 0.35 && !isBimodal) {
    confidence = 'Medium';
  } else {
    confidence = 'Low';
  }

  return {
    prior,
    likelihood,
    posterior,
    entropy: Number(entropy.toFixed(4)),
    normalizedEntropy: Number(normalizedEntropy.toFixed(4)),
    confidence,
    topDomains: sortedDomains,
    isBimodal,
  };
}

/**
 * Feedback loop adjustment: engagement with recommended reel nudges posterior
 */
export function applyFeedbackAdjustment(
  currentPosterior: DomainLikelihoods,
  category: DomainCategory,
  watchPct: number
): { updatedPosterior: DomainLikelihoods; delta: number } {
  // Center watchPct around 0.5: >50% reinforces, <50% dampens
  const delta = (watchPct - 0.5) * 0.15;
  const updated: DomainLikelihoods = { ...currentPosterior };

  if (category in updated) {
    updated[category] = Math.max(0.02, updated[category] + delta);
  }

  // Renormalize
  let sum = 0;
  for (const d of ALL_DOMAINS) {
    if (d !== 'Other') sum += updated[d];
  }
  for (const d of ALL_DOMAINS) {
    if (d !== 'Other') {
      updated[d] = Number((updated[d] / sum).toFixed(4));
    }
  }

  return { updatedPosterior: updated, delta: Number(delta.toFixed(4)) };
}
