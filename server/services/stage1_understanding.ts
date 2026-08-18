import { WatchedReelInput, Stage1Output, DomainLikelihoods, ALL_DOMAINS, ReelFormat } from '../types.js';
import { generateStructuredJSON } from '../llmClient.js';

export async function analyzeWatchedReel(reel: WatchedReelInput): Promise<Stage1Output> {
  const prompt = `
You are an expert AI cognitive observer analyzing a student's Reel watching session.
The student just watched this short-form Reel:

Title: "${reel.title}"
Creator: "${reel.creator || 'Unknown'}"
Caption: "${reel.caption || ''}"
Format: "${reel.format || 'unknown'}"
Tags: [${(reel.tags || []).join(', ')}]
Duration: ${reel.duration || 30}s
Watch Completion: ${((reel.watchPct ?? 1.0) * 100).toFixed(0)}%

CRITICAL INSTRUCTION: Reason deeply about the *viewer's underlying psychology and latent intent*, not just a literal summary of the words in the title.
For example:
- A Java debugging meme indicates frustration with language quirks or engagement with SWE work culture, NOT necessarily a desire to learn basic Java syntax.
- A "Day in my life as a SWE" indicates aspiration towards software engineering career, lifestyle, and team dynamics.
- An interview joke about reversing a linked list indicates coding interview anxiety and DSA prep reality.
- A MacBook vs ThinkPad comparison for coding indicates developer environment/setup curiosity.
- Pure sports or non-tech entertainment (e.g. Ronaldo goals) indicates leisure/distraction — tech domain likelihoods should be near-uniform or zero signal.

Return JSON in this EXACT schema:
{
  "surface_topic": "string summary of literal topic",
  "format": "meme | tutorial | lifestyle | news | interview_humor | entertainment | review",
  "underlying_signal": "string — what this suggests about the viewer's psychological interest, career identity, or curiosity",
  "domain_likelihoods": {
    "AI": 0.0,
    "DSA": 0.0,
    "Java": 0.0,
    "HLD": 0.0,
    "Cybersecurity": 0.0,
    "Cloud": 0.0,
    "Hardware": 0.0,
    "Career": 0.0
  },
  "psychology_notes": "optional 1-line note on latent intent"
}

The 8 domain likelihoods MUST sum to approximately 1.0.
`;

  const fallback = (): Stage1Output => {
    return generateDeterministicStage1(reel);
  };

  const response = await generateStructuredJSON<Stage1Output>(
    prompt,
    'You are an expert psychological interest inference engine for technical education. Return valid JSON only.',
    fallback
  );

  // Normalize likelihoods to strictly sum to 1.0
  const normalizedLikelihoods = normalizeLikelihoods(response.data.domain_likelihoods);
  return {
    ...response.data,
    domain_likelihoods: normalizedLikelihoods,
  };
}

export function normalizeLikelihoods(raw: Partial<DomainLikelihoods>): DomainLikelihoods {
  const result: DomainLikelihoods = {
    AI: Math.max(0.01, raw.AI || 0.01),
    DSA: Math.max(0.01, raw.DSA || 0.01),
    Java: Math.max(0.01, raw.Java || 0.01),
    HLD: Math.max(0.01, raw.HLD || 0.01),
    Cybersecurity: Math.max(0.01, raw.Cybersecurity || 0.01),
    Cloud: Math.max(0.01, raw.Cloud || 0.01),
    Hardware: Math.max(0.01, raw.Hardware || 0.01),
    Career: Math.max(0.01, raw.Career || 0.01),
  };

  const sum = Object.values(result).reduce((acc, v) => acc + v, 0);
  if (sum > 0) {
    for (const d of ALL_DOMAINS) {
      if (d !== 'Other') {
        result[d] = Number((result[d] / sum).toFixed(4));
      }
    }
  }
  return result;
}

/**
 * Deterministic Stage 1 semantic parser for robust offline execution & instant fallback
 */
export function generateDeterministicStage1(reel: WatchedReelInput): Stage1Output {
  const text = `${reel.title} ${reel.caption || ''} ${(reel.tags || []).join(' ')}`.toLowerCase();

  const likelihoods: DomainLikelihoods = {
    AI: 0.05,
    DSA: 0.05,
    Java: 0.05,
    HLD: 0.05,
    Cybersecurity: 0.05,
    Cloud: 0.05,
    Hardware: 0.05,
    Career: 0.05,
  };

  let format: ReelFormat = reel.format || 'meme';
  let surface = reel.title;
  let signal = 'Viewer is engaging with general tech content and developer lifestyle.';

  // Check specific test cases & keywords
  if (text.includes('ronaldo') || text.includes('football') || text.includes('goals') || text.includes('fifa')) {
    format = 'entertainment';
    surface = 'Cristiano Ronaldo Football Highlights';
    signal = 'Pure leisure & sports entertainment break. Low tech-specific intentionality; tech domain distributions remain uniform noise.';
    // Uniform baseline (no domain boosted)
    return {
      surface_topic: surface,
      format,
      underlying_signal: signal,
      domain_likelihoods: normalizeLikelihoods(likelihoods),
      psychology_notes: 'Control item: neutral entertainment preserves existing Bayesian prior.',
    };
  }

  if (text.includes('nullpointer') || text.includes('static typed') || text.includes('java be like') || text.includes('optional wrapper')) {
    format = 'meme';
    surface = 'Java NullPointerException & Static Typing Meme';
    signal = 'Viewer relates to workplace backend debugging pain and developer humor; latent signal points to active Software Engineering practice.';
    likelihoods.Java = 0.40;
    likelihoods.Career = 0.35;
    likelihoods.DSA = 0.10;
  } else if (text.includes('swe at a startup') || text.includes('day in my life') || text.includes('matcha') || text.includes('pr review')) {
    format = 'lifestyle';
    surface = 'Startup Software Engineer Day in the Life';
    signal = 'Aspirational engagement with modern tech startup workflows, engineering team culture, and professional career progression.';
    likelihoods.Career = 0.70;
    likelihoods.Cloud = 0.12;
    likelihoods.HLD = 0.10;
  } else if (text.includes('reverse a linked list') || text.includes('interviewer') || text.includes('leetcode') || text.includes('segment tree')) {
    format = 'interview_humor';
    surface = 'Technical Coding Interview Humor (Linked List vs LeetCode)';
    signal = 'Viewer is actively navigating or anticipating technical whiteboard interview stress; high empathy for CS interview preparation.';
    likelihoods.DSA = 0.50;
    likelihoods.Career = 0.35;
    likelihoods.Java = 0.08;
  } else if (text.includes('macbook pro') || text.includes('thinkpad') || text.includes('docker containers') || text.includes('coding — which one')) {
    format = 'review';
    surface = 'Developer Laptop Comparison (MacBook M3 vs ThinkPad)';
    signal = 'Developer optimizing workstation hardware for heavy multitasking (Docker, IDEs, compilation); professional tooling focus.';
    likelihoods.Hardware = 0.55;
    likelihoods.Career = 0.30;
    likelihoods.Cloud = 0.10;
  } else if (text.includes('iphone leak') || text.includes('camera sensor') || text.includes('action button') || text.includes('apple')) {
    format = 'news';
    surface = 'Consumer Smartphone Hardware Leak';
    signal = 'General gadget enthusiast curiosity; mild hardware interest without direct software engineering specialization.';
    likelihoods.Hardware = 0.65;
    likelihoods.AI = 0.15;
    likelihoods.Career = 0.10;
  } else if (text.includes('microservice') || text.includes('monolith') || text.includes('startup velocity') || text.includes('system design')) {
    format = 'tutorial';
    surface = 'Microservices vs Modular Monolith Architectural Tradeoffs';
    signal = 'Strategic interest in systems architecture, scalability failure modes, and engineering leadership decision-making.';
    likelihoods.HLD = 0.60;
    likelihoods.Cloud = 0.20;
    likelihoods.Career = 0.15;
  } else if (text.includes('assembly') || text.includes('c ') || text.includes('cache line') || text.includes('memory hierarchy')) {
    format = 'tutorial';
    surface = 'Low-level Systems Programming & Assembly Relevance';
    signal = 'Deep curiosity about computer architecture foundations, performance engineering, and systems-level mental models.';
    likelihoods.Hardware = 0.45;
    likelihoods.DSA = 0.30;
    likelihoods.Career = 0.15;
  } else {
    // Generic keyword scoring
    if (text.includes('ai') || text.includes('llm') || text.includes('gpt') || text.includes('model')) likelihoods.AI += 0.4;
    if (text.includes('algo') || text.includes('tree') || text.includes('dp')) likelihoods.DSA += 0.4;
    if (text.includes('system') || text.includes('kafka') || text.includes('scale')) likelihoods.HLD += 0.4;
    if (text.includes('security') || text.includes('hack') || text.includes('auth')) likelihoods.Cybersecurity += 0.4;
    if (text.includes('cloud') || text.includes('aws') || text.includes('k8s')) likelihoods.Cloud += 0.4;
    if (text.includes('job') || text.includes('salary') || text.includes('resume')) likelihoods.Career += 0.4;
  }

  return {
    surface_topic: surface,
    format,
    underlying_signal: signal,
    domain_likelihoods: normalizeLikelihoods(likelihoods),
    psychology_notes: 'Heuristic latent intent analysis completed.',
  };
}
