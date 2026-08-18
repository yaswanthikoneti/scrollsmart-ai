export type DomainCategory =
  | 'AI'
  | 'DSA'
  | 'Java'
  | 'HLD'
  | 'Cybersecurity'
  | 'Cloud'
  | 'Hardware'
  | 'Career'
  | 'Other';

export const ALL_DOMAINS: DomainCategory[] = [
  'AI',
  'DSA',
  'Java',
  'HLD',
  'Cybersecurity',
  'Cloud',
  'Hardware',
  'Career',
];

export type ReelFormat =
  | 'meme'
  | 'tutorial'
  | 'lifestyle'
  | 'news'
  | 'interview_humor'
  | 'entertainment'
  | 'review';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type ContentType =
  | 'explainer'
  | 'deep-dive'
  | 'case-study'
  | 'tutorial'
  | 'listicle';

export interface DomainLikelihoods {
  AI: number;
  DSA: number;
  Java: number;
  HLD: number;
  Cybersecurity: number;
  Cloud: number;
  Hardware: number;
  Career: number;
  [key: string]: number;
}

export interface WatchedReelInput {
  title: string;
  creator?: string;
  caption?: string;
  format?: ReelFormat;
  tags?: string[];
  thumbnailUrl?: string;
  duration?: number;
  watchPct?: number;
}

export interface Stage1Output {
  surface_topic: string;
  format: ReelFormat;
  underlying_signal: string;
  domain_likelihoods: DomainLikelihoods;
  psychology_notes?: string;
}

export interface PosteriorState {
  distribution: DomainLikelihoods;
  entropy: number;
  confidence: 'High' | 'Medium' | 'Low';
  topDomains: { domain: DomainCategory; score: number }[];
  step: number;
  updatedAt: string;
}

export interface CuratedReel {
  id: number;
  title: string;
  category: DomainCategory;
  difficulty: DifficultyLevel;
  content_type: ContentType;
  description: string;
  author: string;
  duration: number;
  likes: string;
  embedding?: number[];
  tags: string[];
  isHypeBait?: boolean;
}

export interface RetrievalCandidate {
  reel: CuratedReel;
  relevanceScore: number;
  mmrScore: number;
  noveltyPenalty: number;
  rank: number;
}

export interface CriticDecision {
  candidate: CuratedReel;
  approved: boolean;
  reason: string;
  regexFiltered: boolean;
  attempt: number;
}

export interface Stage4Output {
  selectedReel: CuratedReel;
  rejections: CriticDecision[];
  hypeFilterBypassed: boolean;
  totalAttempts: number;
}

export interface StructuredRecommendation {
  'CURRENT REEL': string;
  'INTEREST DETECTED': string;
  'WHY': string;
  'RECOMMENDED TECH REEL': string;
  'CATEGORY': DomainCategory;
  'WHY THIS RECOMMENDATION': string;
  'DIFFICULTY': DifficultyLevel;
  'CONFIDENCE': 'High' | 'Medium' | 'Low';
}

export interface PipelineExecutionLog {
  timestamp: string;
  watchEventId: number;
  watchedReel: WatchedReelInput;
  stage1: Stage1Output;
  stage2: {
    prior: DomainLikelihoods;
    likelihood: DomainLikelihoods;
    posterior: DomainLikelihoods;
    entropy: number;
    confidence: 'High' | 'Medium' | 'Low';
    topDomains: string[];
    feedbackApplied?: { watchPct: number; delta: DomainLikelihoods };
  };
  stage3: {
    queryTopicBlend: string;
    topMmrCandidates: RetrievalCandidate[];
    lambdaUsed: number;
  };
  stage4: Stage4Output;
  stage5: StructuredRecommendation;
}

export interface SessionRecord {
  id: string;
  createdAt: string;
  posterior: DomainLikelihoods;
  posteriorHistory: PosteriorState[];
  watchHistory: PipelineExecutionLog[];
  recommendedReelIds: number[];
}

export interface SeedWatchItem extends WatchedReelInput {
  id: string;
  demoTrapRole: string;
  expectedInsight: string;
  visualTheme: 'code' | 'lifestyle' | 'humor' | 'hardware' | 'sports' | 'mobile' | 'system' | 'lowlevel';
  simulatedStats: {
    views: string;
    likes: string;
    comments: string;
    soundtrack: string;
  };
}
