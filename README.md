# ScrollSmart: AI Reel Recommendation Agent

> **An intelligent agent that watches a student's short-form Reel session, infers their latent underlying interest (not just surface keywords), and recommends one genuinely useful, non-hype tech Reel after each watch — with full explainability and a calibrated confidence score.**

---

## 🎯 The Core Problem: The "Keyword Trap"

Standard recommender systems rely on superficial keyword matching. When a student watches:
1. A **Java meme** → naive models suggest basic Java syntax tutorials.
2. A **Startup SWE Day-in-the-Life** → naive models switch entirely to lifestyle vlogs.
3. An **Interview Humor joke about linked lists** → naive models jump to intro DSA.
4. A **MacBook vs ThinkPad tech comparison** → naive models spam laptop affiliate links.

**The latent truth:** The student isn't shopping for laptops or relearning `System.out.println()`. They are an aspiring **Software Engineer** exploring professional developer culture and preparing for technical roles.

ScrollSmart solves this with a **5-stage Bayesian and Adversarial inference pipeline**.

---

## 🏗️ 5-Stage Architecture Pipeline

```
[Student Watches Reel]
        │
        ▼
┌─────────────────────────────────────────────────────────────┐
│ STAGE 1: AI Understanding (Cognitive Tagging)                │
│ • Surface topic extraction                                  │
│ • Format classification (meme, tutorial, lifestyle, etc.)   │
│ • Underlying Signal: Student psychology & latent intent     │
│ • Domain Likelihood Vector L(D)                             │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│ STAGE 2: Interest Detection (Bayesian Posterior Update)      │
│ • P_new(D) ∝ L(D) × P_prior(D) with Laplace smoothing       │
│ • Shannon Entropy: H(P) = -∑ p_i log2(p_i)                  │
│ • Calibrated Confidence: High (>55%), Medium (35-55%), Low  │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│ STAGE 3: Recommendation Retrieval (Vector Embedding + MMR)  │
│ • Blended latent interest embedding (Gemini / pgvector)     │
│ • Maximal Marginal Relevance: λ=0.70 relevance, 0.30 novelty│
│ • Session redundancy penalty against past recommendations    │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│ STAGE 4: Hype Filter (Generator–Critic Adversarial Loop)    │
│ • Pre-filter: Regex scan for listicles & "learn X in 10s"   │
│ • LLM Critic: Skeptical CS student role-play                │
│ • Rejection audit trace with reason logging                 │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│ STAGE 5: Structured Output Schema                           │
│ • CURRENT REEL                                              │
│ • INTEREST DETECTED (Top domain & probability)              │
│ • WHY (Latent evidence synthesis)                           │
│ • RECOMMENDED TECH REEL                                     │
│ • CATEGORY (AI | DSA | Java | HLD | Cyber | Cloud | Career) │
│ • WHY THIS RECOMMENDATION (Screened against hype)           │
│ • DIFFICULTY (Beginner | Intermediate | Advanced)           │
│ • CONFIDENCE (Entropy calibrated)                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 📐 Mathematical Formulation

### 1. Bayesian Posterior Update
Given prior distribution $P_{t-1}(D)$ across the 8-domain taxonomy $D \in \{\text{AI, DSA, Java, HLD, Cybersecurity, Cloud, Hardware, Career}\}$:
$$P_t(D) = \frac{(L(D) + \alpha) \cdot P_{t-1}(D)}{\sum_{k} (L(k) + \alpha) \cdot P_{t-1}(k)}$$
where $\alpha = 0.02$ provides Laplace smoothing to prevent zero-probability lock-in.

### 2. Shannon Entropy & Calibrated Confidence
$$H(P) = -\sum_{i=1}^{8} p_i \log_2(p_i)$$
- **High Confidence**: Top domain $p_{\max} \ge 0.55$ and normalized entropy $\le 0.45$.
- **Medium Confidence**: Top domain $0.35 \le p_{\max} < 0.55$.
- **Low Confidence**: $p_{\max} < 0.35$ or bimodal distribution.

### 3. Maximal Marginal Relevance (MMR)
$$\text{MMR}(c) = \lambda \cdot \text{Sim}(c, q) - (1 - \lambda) \cdot \max_{r \in R} \text{Sim}(c, r)$$
where $\lambda = 0.70$, $q$ is the blended latent interest vector, and $R$ is the set of previously recommended items.

---

## 🎬 8-Item Demo Script (The Trap Case Walkthrough)

| Step | Watched Reel | Surface Keywords | True Latent Domain | Expected Recommendation |
|---|---|---|---|---|
| **1** | Java OOP Meme | "Java", "Syntax", "OOP" | **Career / SWE Culture** | *Refactoring Spaghetti Code into Domain Models* |
| **2** | Day in Life of L5 SWE | "Coffee", "Lifestyle", "Vlog" | **Career / SWE Culture** | *System Design Primer: Distributed Caching & Redis* |
| **3** | Linked List Interview Joke | "DSA", "LeetCode", "Humor" | **DSA / Interview Prep** | *Visualizing B-Trees vs LSM-Trees in Storage Engines* |
| **4** | M4 MacBook Pro vs ThinkPad | "MacBook", "Hardware", "Review"| **Hardware / Systems** | *How CPU Branch Predictors Work (Spectre Explainer)* |
| **5** | CSS Center a Div Comedy | "CSS", "Frontend", "Meme" | **Career / Fullstack** | *Garbage Collection Internals: JVM ZGC vs Go GC* |
| **6** | Football Highlights | "Sports", "Non-tech" | **Dampens Confidence** | *Safe exploratory technical anchor* |

---

## 🛠️ Stack & Technologies

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, Motion.
- **Backend**: Node.js, Express, TypeScript (TSX).
- **LLM Pipeline**: Gemini 2.5 Flash (`@google/genai`) with Groq fallback.
- **Vector & Data Storage**: In-memory relational & cosine vector store (compatible with Neon Postgres + pgvector).

---

## 🚀 Future Roadmap (v2)

1. **Identity vs Curiosity Vector Separation**: Orthogonal embedding spaces separating long-term student identity from transient curiosity bursts.
2. **Zone of Proximal Development (ZPD) Sequencing**: Automatic difficulty ramping (Beginner → Intermediate → Advanced) from watch completion rate.
3. **Thompson-Sampling Multi-Armed Bandit Allocation**: Balancing technical exploration with interest exploitation.
