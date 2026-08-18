import {
  WatchedReelInput,
  Stage1Output,
  PosteriorState,
  CuratedReel,
  StructuredRecommendation,
  Stage4Output,
} from '../types.js';

export function formatStructuredRecommendation(
  watchedReel: WatchedReelInput,
  stage1: Stage1Output,
  posteriorState: PosteriorState,
  stage4: Stage4Output
): StructuredRecommendation {
  const selected = stage4.selectedReel;

  // Format detected interest: top domain, or top 2 if close
  const top1 = posteriorState.topDomains[0];
  const top2 = posteriorState.topDomains[1];

  let interestDetected = `${top1.domain} (${(top1.score * 100).toFixed(0)}%)`;
  if (top2 && (top1.score - top2.score < 0.15 || top2.score > 0.25)) {
    interestDetected = `${top1.domain} (${(top1.score * 100).toFixed(0)}%) & ${top2.domain} (${(top2.score * 100).toFixed(0)}%)`;
  }

  // Evidence synthesis
  const whyEvidence = `Observed underlying signal: "${stage1.underlying_signal}". Bayesian posterior shifted mass to ${top1.domain} with normalized entropy ${posteriorState.entropy.toFixed(2)}. Evidence indicates latent interest in professional ${top1.domain} practices beyond surface keywords.`;

  // Why this recommendation was selected (including hype screening note)
  let whyRec = `Directly serves latent ${selected.category} curiosity with high-leverage ${selected.content_type} on ${selected.description.slice(0, 100)}...`;
  if (stage4.rejections.length > 0) {
    whyRec += ` Screened against ${stage4.rejections.length} hype/clickbait candidate(s) via adversarial CS critic before approving.`;
  } else {
    whyRec += ` Validated as non-hype engineering content via CS student critic.`;
  }

  return {
    'CURRENT REEL': `"${watchedReel.title}" (${watchedReel.creator || 'Creator'}) [${stage1.format}]`,
    'INTEREST DETECTED': interestDetected,
    'WHY': whyEvidence,
    'RECOMMENDED TECH REEL': selected.title,
    'CATEGORY': selected.category,
    'WHY THIS RECOMMENDATION': whyRec,
    'DIFFICULTY': selected.difficulty,
    'CONFIDENCE': posteriorState.confidence,
  };
}
