import { GoogleGenAI } from '@google/genai';

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

export interface LLMResponse<T> {
  data: T;
  provider: 'gemini' | 'groq' | 'fallback';
  model: string;
  rawText: string;
  latencyMs: number;
}

/**
 * Robust JSON generation with Gemini first, Groq fallback, and deterministic heuristic fallback.
 */
export async function generateStructuredJSON<T>(
  prompt: string,
  systemInstruction?: string,
  fallbackGenerator?: () => T
): Promise<LLMResponse<T>> {
  const startTime = Date.now();

  // 1. Try Gemini
  const ai = getGeminiClient();
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          systemInstruction: systemInstruction || 'You are an expert AI recommendation agent. Return only valid raw JSON.',
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const rawText = response.text || '';
      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      const parsed = JSON.parse(cleaned) as T;
      return {
        data: parsed,
        provider: 'gemini',
        model: 'gemini-3.7-flash',
        rawText,
        latencyMs: Date.now() - startTime,
      };
    } catch (err: any) {
      console.warn('[LLMClient] Gemini call failed or rate-limited, checking Groq/fallback:', err?.message || err);
    }
  }

  // 2. Try Groq if GROQ_API_KEY is available
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey && groqKey !== '') {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: (systemInstruction || '') + '\nOutput ONLY valid JSON. No markdown, no preface.',
            },
            { role: 'user', content: prompt },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.2,
        }),
      });

      if (res.ok) {
        const groqJson = await res.json();
        const content = groqJson.choices?.[0]?.message?.content || '{}';
        const parsed = JSON.parse(content) as T;
        return {
          data: parsed,
          provider: 'groq',
          model: 'llama-3.3-70b-versatile',
          rawText: content,
          latencyMs: Date.now() - startTime,
        };
      }
    } catch (groqErr: any) {
      console.warn('[LLMClient] Groq fallback failed:', groqErr?.message || groqErr);
    }
  }

  // 3. Fallback deterministic generator
  if (fallbackGenerator) {
    const fallbackData = fallbackGenerator();
    return {
      data: fallbackData,
      provider: 'fallback',
      model: 'deterministic-heuristic-v1',
      rawText: JSON.stringify(fallbackData, null, 2),
      latencyMs: Date.now() - startTime,
    };
  }

  throw new Error('All LLM providers failed and no fallback generator was supplied.');
}

/**
 * Vector embedding generator using Gemini embedding or semantic hashing
 */
export async function getEmbedding(text: string): Promise<number[]> {
  const ai = getGeminiClient();
  if (ai) {
    try {
      const result = await ai.models.embedContent({
        model: 'gemini-embedding-2-preview',
        contents: text,
      });

      const values = (result as any).embedding?.values || (result as any).embeddings?.[0]?.values;
      if (values && values.length > 0) {
        return normalizeVector(values);
      }
    } catch (err: any) {
      console.warn('[LLMClient] Gemini embed failed, using semantic feature embedding:', err?.message || err);
    }
  }

  return generateDeterministicEmbedding(text, 768);
}

/**
 * Normalizes a vector to unit length (L2 norm)
 */
export function normalizeVector(vec: number[]): number[] {
  let sumSq = 0;
  for (let i = 0; i < vec.length; i++) {
    sumSq += vec[i] * vec[i];
  }
  const mag = Math.sqrt(sumSq);
  if (mag === 0) return vec;
  return vec.map((v) => v / mag);
}

/**
 * Generates a high-dimensional deterministic feature embedding (768 dim)
 * with semantic domain clusters for DSA, HLD, Java, AI, Cloud, Cybersecurity, Hardware, Career.
 */
export function generateDeterministicEmbedding(text: string, dim: number = 768): number[] {
  const vec = new Array(dim).fill(0);
  const lower = text.toLowerCase();

  // Domain concept anchors to guarantee semantic spatial separation in 768-dim space
  const domainAnchors: Record<string, { start: number; end: number; keywords: string[] }> = {
    AI: {
      start: 0,
      end: 95,
      keywords: ['ai', 'llm', 'transformer', 'machine learning', 'neural', 'gemini', 'gpt', 'deep learning', 'diffusion', 'loss', 'gradient', 'weights', 'inference', 'rag'],
    },
    DSA: {
      start: 96,
      end: 191,
      keywords: ['dsa', 'algorithm', 'data structure', 'leetcode', 'tree', 'graph', 'dynamic programming', 'linked list', 'binary search', 'trie', 'time complexity', 'big o'],
    },
    Java: {
      start: 192,
      end: 287,
      keywords: ['java', 'jvm', 'garbage collector', 'spring', 'spring boot', 'memory management', 'thread', 'bytecode', 'concurrency', 'multithreading', 'oop', 'static typed'],
    },
    HLD: {
      start: 288,
      end: 383,
      keywords: ['hld', 'system design', 'architecture', 'distributed', 'kafka', 'sharding', 'scalability', 'microservices', 'load balancer', 'cache', 'redis', 'partition', 'cap theorem'],
    },
    Cybersecurity: {
      start: 384,
      end: 479,
      keywords: ['cybersecurity', 'security', 'oauth', 'jwt', 'penetration', 'xss', 'sql injection', 'crypto', 'zero trust', 'encryption', 'firewall', 'vulnerability', 'auth'],
    },
    Cloud: {
      start: 480,
      end: 575,
      keywords: ['cloud', 'aws', 'gcp', 'kubernetes', 'k8s', 'docker', 'container', 'serverless', 'lambda', 'terraform', 'ci/cd', 'devops', 'monitoring', 'infra'],
    },
    Hardware: {
      start: 576,
      end: 671,
      keywords: ['hardware', 'cpu', 'gpu', 'macbook', 'thinkpad', 'silicon', 'ram', 'arm', 'x86', 'architecture', 'cache l1', 'registers', 'laptop', 'thermal', 'fpga'],
    },
    Career: {
      start: 672,
      end: 767,
      keywords: ['career', 'swe', 'software engineer', 'startup', 'faang', 'interview', 'salary', 'resume', 'promotion', 'junior', 'senior', 'tech lead', 'compensation', 'offer', 'culture'],
    },
  };

  // Seed text character hashes
  for (let i = 0; i < lower.length; i++) {
    const code = lower.charCodeAt(i);
    const pos = (code * 31 + i * 17) % dim;
    vec[pos] += Math.sin(code + i);
  }

  // Inject domain weight activations
  for (const [, anchor] of Object.entries(domainAnchors)) {
    let matchCount = 0;
    for (const kw of anchor.keywords) {
      if (lower.includes(kw)) {
        matchCount += 1.5;
      }
    }
    if (matchCount > 0) {
      for (let idx = anchor.start; idx <= anchor.end; idx++) {
        vec[idx] += matchCount * (1.0 + Math.cos(idx * 0.1));
      }
    }
  }

  return normalizeVector(vec);
}

/**
 * Computes cosine similarity between two unit vectors
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  if (denom === 0) return 0;
  return Math.max(-1, Math.min(1, dot / denom));
}
