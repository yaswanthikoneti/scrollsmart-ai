import { CuratedReel, DomainLikelihoods, RetrievalCandidate } from '../types.js';
import { CURATED_REELS_BANK } from '../data/curatedBank.js';
import { cosineSimilarity, getEmbedding } from '../llmClient.js';

export interface RetrievalResult {
  queryTopicBlend: string;
  topCandidates: RetrievalCandidate[];
  lambdaUsed: number;
}

/**
 * Retrieves and re-ranks candidate reels using vector similarity + MMR diversity
 */
export async function retrieveCandidatesWithMMR(
  posterior: DomainLikelihoods,
  surfaceTopic: string,
  alreadyRecommendedIds: number[],
  lambda: number = 0.70,
  topK: number = 8
): Promise<RetrievalResult> {
  // Sort domains by posterior mass
  const sorted = Object.entries(posterior)
    .sort(([, a], [, b]) => b - a);

  const top1 = sorted[0];
  const top2 = sorted[1];

  // Synthesize blended search query representation
  let queryTopicBlend = `${top1[0]} (${(top1[1] * 100).toFixed(0)}%)`;
  if (top2 && top2[1] > 0.15) {
    queryTopicBlend += `, ${top2[0]} (${(top2[1] * 100).toFixed(0)}%)`;
  }
  queryTopicBlend += ` context: ${surfaceTopic}`;

  const queryVector = await getEmbedding(
    `Domain: ${top1[0]} ${top2 ? top2[0] : ''}. Deep technical concepts, architectural foundations, software engineering practices: ${surfaceTopic}`
  );

  // Retrieve already recommended reels for diversity penalty
  const alreadyRecommendedReels = CURATED_REELS_BANK.filter((r) =>
    alreadyRecommendedIds.includes(r.id)
  );

  // Score each candidate in the bank
  const scoredCandidates = CURATED_REELS_BANK.map((candidate) => {
    const relScore = cosineSimilarity(queryVector, candidate.embedding);

    // Compute maximum similarity to any previously recommended reel in this session
    let maxSimToPrior = 0;
    if (alreadyRecommendedReels.length > 0) {
      for (const prior of alreadyRecommendedReels) {
        const sim = cosineSimilarity(candidate.embedding, prior.embedding);
        if (sim > maxSimToPrior) {
          maxSimToPrior = sim;
        }
      }
    }

    // Heavy penalty if already recommended in this exact session
    const isAlreadyShown = alreadyRecommendedIds.includes(candidate.id);
    const redundancyPenalty = isAlreadyShown ? 0.9 : maxSimToPrior;

    // MMR formula: score = lambda * relevance - (1 - lambda) * max_similarity_to_history
    const mmrScore = lambda * relScore - (1 - lambda) * redundancyPenalty;

    return {
      reel: candidate,
      relevanceScore: Number(relScore.toFixed(4)),
      noveltyPenalty: Number(redundancyPenalty.toFixed(4)),
      mmrScore: Number(mmrScore.toFixed(4)),
      rank: 0,
    };
  });

  // Sort by MMR score descending
  scoredCandidates.sort((a, b) => b.mmrScore - a.mmrScore);

  // Assign ranks
  const topCandidates = scoredCandidates.slice(0, topK).map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  return {
    queryTopicBlend,
    topCandidates,
    lambdaUsed: lambda,
  };
}
