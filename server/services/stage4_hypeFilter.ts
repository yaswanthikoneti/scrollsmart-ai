import { CuratedReel, RetrievalCandidate, Stage4Output, CriticDecision } from '../types.js';
import { generateStructuredJSON } from '../llmClient.js';

// Regex patterns for instant pre-filtering of obvious sensationalist hype templates
const HYPE_PATTERNS: { regex: RegExp; rule: string }[] = [
  { regex: /\b\d+\s+(tools|hacks|tips|secrets|websites|cheats|apps)\b/i, rule: 'Numbered listicle template' },
  { regex: /won'?t\s+believe/i, rule: 'Sensationalist "won\'t believe" phrase' },
  { regex: /hired\s+in\s+\d+\s+weeks/i, rule: 'Get-hired-fast guarantee' },
  { regex: /get\s+hired\s+instantly/i, rule: 'Instant hiring claim' },
  { regex: /passive\s+income/i, rule: 'Passive income scam wording' },
  { regex: /without\s+coding/i, rule: 'No-coding shortcut promise' },
  { regex: /1000x\s+faster/i, rule: 'Exaggerated 1000x multiplier' },
  { regex: /10\s+billion\s+users/i, rule: 'Unrealistic hyperbolic scaling title' },
  { regex: /number\s+\d+\s+will\s+shock/i, rule: 'Clickbait curiosity cliff' },
  { regex: /replace\s+\d+%\s+of\s+software/i, rule: 'Alarmist tech replacement doom' },
  { regex: /cheats\s+that\s+faang/i, rule: 'FAANG interview conspiracy bait' },
];

/**
 * Fast regex pre-filter check
 */
export function checkHypeRegex(title: string, description: string): { isHype: boolean; matchedRule?: string } {
  const combined = `${title} ${description}`;
  for (const pattern of HYPE_PATTERNS) {
    if (pattern.regex.test(combined)) {
      return { isHype: true, matchedRule: pattern.rule };
    }
  }
  return { isHype: false };
}

/**
 * Runs the Generator-Critic adversarial loop over MMR candidates
 */
export async function runHypeFilterLoop(
  candidates: RetrievalCandidate[],
  latentDomain: string
): Promise<Stage4Output> {
  const rejections: CriticDecision[] = [];
  const maxAttempts = 3;

  for (let i = 0; i < Math.min(candidates.length, maxAttempts); i++) {
    const candidate = candidates[i].reel;
    const attemptNum = i + 1;

    // 1. Cheap Regex Pre-Filter check
    const regexResult = checkHypeRegex(candidate.title, candidate.description);
    if (regexResult.isHype || candidate.content_type === 'listicle' || candidate.isHypeBait) {
      rejections.push({
        candidate,
        approved: false,
        reason: `Critic rejected: Superficial clickbait pattern (${regexResult.matchedRule || 'Listicle hype format'}). Lacks technical rigor, code architecture, or algorithmic substance.`,
        regexFiltered: regexResult.isHype,
        attempt: attemptNum,
      });
      continue;
    }

    // 2. LLM Critic Evaluation (Skeptical CS Student persona)
    const criticDecision = await evaluateWithLLMCritic(candidate, latentDomain, attemptNum);

    if (criticDecision.approved) {
      return {
        selectedReel: candidate,
        rejections,
        hypeFilterBypassed: false,
        totalAttempts: attemptNum,
      };
    } else {
      rejections.push(criticDecision);
    }
  }

  // 3. Fallback: If all candidates rejected up to max attempts, pick top candidate with bypass flag
  const fallbackPick = candidates[0]?.reel || {
    id: 999,
    title: 'Computer Systems: A Programmer\'s Perspective (Foundations)',
    category: 'Career',
    difficulty: 'Intermediate',
    content_type: 'deep-dive',
    description: 'Foundational systems principles bridging memory hierarchy, machine code, and system calls.',
    author: '@systems_core',
    duration: 60,
    likes: '50K',
    embedding: [],
    tags: ['Systems', 'Fundamentals'],
  };

  return {
    selectedReel: fallbackPick,
    rejections,
    hypeFilterBypassed: true,
    totalAttempts: rejections.length,
  };
}

/**
 * Roleplays the Skeptical CS Student Critic
 */
async function evaluateWithLLMCritic(
  reel: CuratedReel,
  latentDomain: string,
  attempt: number
): Promise<CriticDecision> {
  const prompt = `
You are an exceptionally sharp, skeptical Computer Science upperclassman reviewing short-form video recommendations.
You despise shallow "10 AI tools to get rich" or "5 secret cheats to pass FAANG" clickbait videos.
You ONLY approve videos that provide genuine engineering depth, algorithmic clarity, architectural mental models, or realistic career insights.

Candidate Video to Review:
Title: "${reel.title}"
Category: ${reel.category} (User latent focus: ${latentDomain})
Difficulty: ${reel.difficulty}
Content Type: ${reel.content_type}
Description: "${reel.description}"

Evaluate whether to APPROVE (substantive, real engineering, useful) or REJECT (hype, clickbait, superficial listicle, marketing buzzwords).
Return JSON with this schema:
{
  "approved": boolean,
  "reason": "Crisp 1-sentence explanation of why you approved or rejected it, written in your authentic skeptical CS student voice."
}
`;

  const fallback = (): { approved: boolean; reason: string } => {
    if (reel.content_type === 'listicle' || reel.isHypeBait) {
      return {
        approved: false,
        reason: 'Critic rejected: Fluffy listicle template with buzzwords and zero algorithmic depth.',
      };
    }
    return {
      approved: true,
      reason: `Critic approved: Substantive ${reel.content_type} covering genuine ${reel.category} mechanisms.`,
    };
  };

  try {
    const res = await generateStructuredJSON<{ approved: boolean; reason: string }>(
      prompt,
      'You are a skeptical CS student critic evaluating tech content quality. Return valid JSON only.',
      fallback
    );

    return {
      candidate: reel,
      approved: res.data.approved,
      reason: res.data.reason,
      regexFiltered: false,
      attempt,
    };
  } catch {
    const fb = fallback();
    return {
      candidate: reel,
      approved: fb.approved,
      reason: fb.reason,
      regexFiltered: false,
      attempt,
    };
  }
}
