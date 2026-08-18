import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.js';
import { runRecommendationPipeline } from './server/services/pipeline.js';
import { SEED_WATCH_SEQUENCE } from './server/data/seedWatchSequence.js';
import { WatchedReelInput, DomainCategory } from './server/types.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Endpoints ---

  // Health check & model connectivity status
  app.get('/api/health', (req, res) => {
    const hasGeminiKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY';
    const hasGroqKey = !!process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== '';
    res.json({
      status: 'ok',
      service: 'ScrollSmart Agent Pipeline',
      geminiConfigured: hasGeminiKey,
      groqConfigured: hasGroqKey,
      curatedReelsCount: db.getCuratedReels().length,
    });
  });

  // Create new session
  app.post('/api/session', (req, res) => {
    const customId = req.body?.id;
    const session = db.createInitialSession(customId);
    res.json({ session });
  });

  // Get session state
  app.get('/api/session/:id', (req, res) => {
    const session = db.getSession(req.params.id);
    res.json({ session });
  });

  // Reset session to uniform prior
  app.post('/api/session/:id/reset', (req, res) => {
    const session = db.resetSession(req.params.id);
    res.json({ session });
  });

  // Get posterior distribution & history for live charts
  app.get('/api/session/:id/posterior', (req, res) => {
    const session = db.getSession(req.params.id);
    const latestState = session.posteriorHistory[session.posteriorHistory.length - 1];
    res.json({
      currentPosterior: session.posterior,
      latestState,
      history: session.posteriorHistory,
      totalEvents: session.watchHistory.length,
    });
  });

  // Core Pipeline Trigger: Watch Event -> Stage 1-5 -> Recommendation
  app.post('/api/session/:id/watch', async (req, res) => {
    try {
      const sessionId = req.params.id;
      const watchedInput: WatchedReelInput = req.body.reel;

      if (!watchedInput || !watchedInput.title) {
        return res.status(400).json({ error: 'Missing reel title or payload' });
      }

      const session = db.getSession(sessionId);
      const result = await runRecommendationPipeline(session, watchedInput);

      res.json({
        success: true,
        session: result.session,
        log: result.log,
        recommendation: result.log.stage5,
      });
    } catch (err: any) {
      console.error('[API Error /session/:id/watch]:', err);
      res.status(500).json({
        error: 'Failed to process recommendation pipeline',
        details: err?.message || String(err),
      });
    }
  });

  // Feedback loop: user watches or skips recommended reel
  app.post('/api/session/:id/feedback', (req, res) => {
    const sessionId = req.params.id;
    const { category, watchPct } = req.body as { category: DomainCategory; watchPct: number };

    if (!category || typeof watchPct !== 'number') {
      return res.status(400).json({ error: 'Missing category or watchPct' });
    }

    const session = db.applyFeedback(sessionId, category, watchPct);
    res.json({ success: true, session });
  });

  // Demo script seed sequence (Trap Case)
  app.get('/api/demo-sequence', (req, res) => {
    res.json({ sequence: SEED_WATCH_SEQUENCE });
  });

  // Curated Reels Pool
  app.get('/api/curated-bank', (req, res) => {
    const { category, difficulty, contentType } = req.query;
    let reels = db.getCuratedReels();

    if (category && category !== 'All') {
      reels = reels.filter((r) => r.category === category);
    }
    if (difficulty && difficulty !== 'All') {
      reels = reels.filter((r) => r.difficulty === difficulty);
    }
    if (contentType && contentType !== 'All') {
      reels = reels.filter((r) => r.content_type === contentType);
    }

    res.json({
      count: reels.length,
      reels: reels.map((r) => ({
        ...r,
        embeddingLength: r.embedding?.length || 0,
      })),
    });
  });

  // --- Vite & Static Asset Handling ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ScrollSmart Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
