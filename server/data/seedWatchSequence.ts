import { WatchedReelInput } from '../types.js';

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

export const SEED_WATCH_SEQUENCE: SeedWatchItem[] = [
  {
    id: 'seed-1',
    title: 'static typed languages be like ☕😭',
    creator: '@javameme_lord',
    caption: 'When you spend 4 hours debugging a NullPointerException in production and it turns out someone passed null into an Optional wrapper 😭 #java #programming #devlife',
    format: 'meme',
    tags: ['Java', 'ProgrammingHumor', 'Meme', 'DevLife'],
    duration: 18,
    watchPct: 1.0,
    demoTrapRole: 'Item 1 of Keyword Trap: Mentions Java, but viewer is consuming programming work culture meme, not language syntax.',
    expectedInsight: 'High likelihood on Java & Career/Culture. Posterior starts leaning toward software engineering culture.',
    visualTheme: 'humor',
    simulatedStats: {
      views: '1.2M',
      likes: '142K',
      comments: '1.8K',
      soundtrack: 'Original Audio - dev_cries',
    },
  },
  {
    id: 'seed-2',
    title: 'Day in my life as a SWE at a startup 💻🥑',
    creator: '@alex.codes.sf',
    caption: '7:30 AM matcha latte, 9 AM standup, 11 AM PR review battle, 2 PM architecture RFC discussion, 6 PM gym. Love the chaotic startup pace! #softwareengineer #tech #vlog #dayinlife',
    format: 'lifestyle',
    tags: ['Career', 'Lifestyle', 'Startup', 'TechLife'],
    duration: 34,
    watchPct: 1.0,
    demoTrapRole: 'Item 2 of Keyword Trap: Lifestyle video with zero code syntax, but clearly reinforces Software Engineering career identity.',
    expectedInsight: 'High likelihood on Career (0.75+) and Cloud/HLD. Multiplies with Item 1: Career posterior mass surges while narrow Java gets diluted.',
    visualTheme: 'lifestyle',
    simulatedStats: {
      views: '890K',
      likes: '98K',
      comments: '2.4K',
      soundtrack: 'Lofi Chill Beats - Coding Vibez',
    },
  },
  {
    id: 'seed-3',
    title: 'Interviewer: reverse a linked list. Me: 😐',
    creator: '@cs_undergrad_fails',
    caption: 'When you spent 3 months practicing Segment Trees and Hard DP on LeetCode, and they ask you two pointer linked list reversal and you forget edge cases 💀 #leetcode #swe #csmajor #codinginterview',
    format: 'interview_humor',
    tags: ['DSA', 'Career', 'Interview', 'Humor'],
    duration: 22,
    watchPct: 1.0,
    demoTrapRole: 'Item 3 of Keyword Trap: Interview humor bridging DSA practice and job hunting reality.',
    expectedInsight: 'Likelihood splits across DSA & Career. Posterior converges heavily on the latent SWE / Career & Interview Prep intersection.',
    visualTheme: 'code',
    simulatedStats: {
      views: '2.4M',
      likes: '280K',
      comments: '4.1K',
      soundtrack: 'Emotional Damage - Meme Sound',
    },
  },
  {
    id: 'seed-4',
    title: 'MacBook Pro M3 Max vs ThinkPad X1 Carbon for coding — which one? 💻⚡',
    creator: '@gadget_dev_reviews',
    caption: 'Comparing thermals, battery life while running 14 Docker containers + IntelliJ, and keyboard feel for marathon programming sessions. #techreview #macbook #thinkpad #developer',
    format: 'review',
    tags: ['Hardware', 'Career', 'DevSetup', 'Laptop'],
    duration: 42,
    watchPct: 1.0,
    demoTrapRole: 'Item 4 of Keyword Trap: Hardware gadget review, but specifically framed around professional dev workflows (Docker/IDE).',
    expectedInsight: 'Hardware + Career signal. Demonstrates Bayesian concentration: Career remains top latent anchor across 4 distinct surface topics!',
    visualTheme: 'hardware',
    simulatedStats: {
      views: '650K',
      likes: '52K',
      comments: '1.2K',
      soundtrack: 'Futuristic Synths - Tech Review',
    },
  },
  {
    id: 'seed-5',
    title: 'Cristiano Ronaldo\'s craziest goals of all time ⚽🔥',
    creator: '@football_classics_hd',
    caption: 'That bicycle kick against Juventus in Turin was pure physics defying magic. Greatest of all time? #cr7 #ronaldo #football #goals #ucl',
    format: 'entertainment',
    tags: ['Sports', 'Football', 'Entertainment', 'Ronaldo'],
    duration: 26,
    watchPct: 1.0,
    demoTrapRole: 'Item 5: Pure Entertainment Control Item! Tests that non-tech noise does not wreck the accumulated posterior distribution.',
    expectedInsight: 'Near-uniform/flat likelihood across tech domains. Posterior remains virtually unchanged (entropy barely shifts).',
    visualTheme: 'sports',
    simulatedStats: {
      views: '5.8M',
      likes: '720K',
      comments: '14.5K',
      soundtrack: 'Epic Orchestral Drop - Stadium Hype',
    },
  },
  {
    id: 'seed-6',
    title: 'New iPhone leak: what\'s changing with the camera sensor & action button 📱',
    creator: '@future_tech_leaks',
    caption: 'Apple is rumored to introduce capacitive capture buttons and stacked CMOS sensors. Here is everything we know so far! #apple #iphone #techleak #mobile',
    format: 'news',
    tags: ['Hardware', 'News', 'ConsumerTech', 'Mobile'],
    duration: 30,
    watchPct: 1.0,
    demoTrapRole: 'Item 6: Consumer Tech News. Adjacent gadget curiosity without software engineering signal.',
    expectedInsight: 'Slight boost to Hardware / General tech, but latent Software Engineering Career posterior remains robust.',
    visualTheme: 'mobile',
    simulatedStats: {
      views: '1.4M',
      likes: '110K',
      comments: '3.8K',
      soundtrack: 'Sleek Minimalist Beats',
    },
  },
  {
    id: 'seed-7',
    title: 'Why microservices might be hurting your early startup velocity ⚠️',
    creator: '@architect_insights',
    caption: 'Distributed tracing, network latency, gRPC schemas, and schema syncing across 12 repos when you only have 2 engineers? Here is why modular monoliths win early. #systemdesign #hld #microservices',
    format: 'tutorial',
    tags: ['HLD', 'Cloud', 'Career', 'Architecture'],
    duration: 46,
    watchPct: 1.0,
    demoTrapRole: 'Item 7 (Extended): Architecture RFC. Shifts posterior toward High-Level System Design & Cloud.',
    expectedInsight: 'HLD and Career get major likelihood mass. Posterior broadens into Senior Backend & Architecture focus.',
    visualTheme: 'system',
    simulatedStats: {
      views: '420K',
      likes: '38K',
      comments: '950',
      soundtrack: 'Ambient Focus Drone',
    },
  },
  {
    id: 'seed-8',
    title: 'Is learning C / Assembly still worth it for CS students in the AI era? 🧠',
    creator: '@systems_prof_kumar',
    caption: 'Understanding memory hierarchy, cache line alignment, and instruction pipelining makes you a 10x better systems engineer, even if you write TypeScript or Python daily. #computerscience #assembly #c #hardware',
    format: 'tutorial',
    tags: ['Hardware', 'DSA', 'Career', 'LowLevel'],
    duration: 49,
    watchPct: 1.0,
    demoTrapRole: 'Item 8 (Extended): Low-level systems debate. High relevance for Systems Architecture & DSA.',
    expectedInsight: 'Likelihood concentrates across Hardware, DSA, and Career.',
    visualTheme: 'lowlevel',
    simulatedStats: {
      views: '310K',
      likes: '45K',
      comments: '1.1K',
      soundtrack: 'Deep Thought - Synthwave',
    },
  },
];
