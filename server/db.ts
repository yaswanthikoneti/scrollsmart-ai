import { SessionRecord, WatchedReelInput, PipelineExecutionLog, DomainCategory } from './types.js';
import { getInitialPrior, applyFeedbackAdjustment } from './services/stage2_posterior.js';
import { CURATED_REELS_BANK } from './data/curatedBank.js';

// In-memory relational & vector-capable store simulating Neon Postgres + pgvector
class StorageEngine {
  private sessions: Map<string, SessionRecord> = new Map();

  constructor() {
    this.createInitialSession('default-session');
  }

  public createInitialSession(id: string = crypto.randomUUID()): SessionRecord {
    const initialPrior = getInitialPrior();
    const session: SessionRecord = {
      id,
      createdAt: new Date().toISOString(),
      posterior: initialPrior,
      posteriorHistory: [
        {
          distribution: initialPrior,
          entropy: 3.0,
          confidence: 'Low',
          topDomains: Object.entries(initialPrior).map(([d, s]) => ({ domain: d as DomainCategory, score: s })),
          step: 0,
          updatedAt: new Date().toISOString(),
        },
      ],
      watchHistory: [],
      recommendedReelIds: [],
    };
    this.sessions.set(id, session);
    return session;
  }

  public getSession(id: string): SessionRecord {
    let session = this.sessions.get(id);
    if (!session) {
      session = this.createInitialSession(id);
    }
    return session;
  }

  public resetSession(id: string): SessionRecord {
    return this.createInitialSession(id);
  }

  public listSessions(): { id: string; createdAt: string; eventCount: number }[] {
    return Array.from(this.sessions.values()).map((s) => ({
      id: s.id,
      createdAt: s.createdAt,
      eventCount: s.watchHistory.length,
    }));
  }

  public applyFeedback(sessionId: string, category: DomainCategory, watchPct: number): SessionRecord {
    const session = this.getSession(sessionId);
    const { updatedPosterior } = applyFeedbackAdjustment(session.posterior, category, watchPct);
    session.posterior = updatedPosterior;

    // Log the feedback event
    const lastLog = session.watchHistory[session.watchHistory.length - 1];
    if (lastLog) {
      lastLog.stage2.feedbackApplied = {
        watchPct,
        delta: updatedPosterior,
      };
    }
    return session;
  }

  public getCuratedReels() {
    return CURATED_REELS_BANK;
  }
}

export const db = new StorageEngine();
