import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { DsaQuestion, DsaNote } from "../models";

type Difficulty = "EASY" | "MEDIUM" | "HARD";
type LearningStage = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "PROFESSIONAL";

export interface NormalizedQuestion {
  slug: string;
  title: string;
  leetcodeId?: number;
  url?: string;
  track: "DSA" | "LANGUAGE";
  supportedLanguages: ("PYTHON" | "CPP" | "JAVASCRIPT")[];
  difficulty: Difficulty;
  learningStage: LearningStage;
  orderRank: number;
  topic: string;
  pattern: string;
  patterns: string[];
  acceptanceRate?: number;
  companyFrequency: number;
  isStarter: boolean;
  sheetTags: string[];
  sheetOrder: Record<string, number>;
  companyTags: string[];
  errorFocusTags: string[];
  conceptNoteSlug?: string;
  noteLinksByLanguage: {
    python?: string;
    cpp?: string;
    js?: string;
  };
  referenceSolutions: {
    python?: string;
    cpp?: string;
    js?: string;
  };
  source: "DSA_SHEET" | "LEETCRACK" | "LEETCODE_CSV" | "CURATED_LANG";
}

export interface NormalizedNote {
  slug: string;
  title: string;
  topic: string;
  pattern?: string;
  language: "ALL" | "PYTHON" | "CPP" | "JAVASCRIPT";
  summary: string;
  markdown: string;
  externalUrl?: string;
  sourceFile?: string;
}

const SHEET_TAG_MAP: Record<string, string> = {
  "SDE Sheet Striver": "STRIVER_SDE",
  "Love Babbar DSA Sheet": "LOVE_BABBAR",
  "DP Sheet Striver": "STRIVER_DP",
  "A to Z DSA Sheet Striver": "STRIVER_A2Z",
};

// Standard beginner-first curated order per topic (where to start!)
const CURATED_ORDER_BY_SLUG: Record<string, { topic: string; pattern: string; rank: number; stage: LearningStage; starter?: boolean }> = {
  // Arrays — Step-by-step Beginner -> Intermediate -> Advanced -> Professional
  "two-sum": { topic: "Arrays", pattern: "Hash Table", rank: 1, stage: "BEGINNER", starter: true },
  "remove-duplicates-from-sorted-array": { topic: "Arrays", pattern: "Two Pointers", rank: 2, stage: "BEGINNER", starter: true },
  "remove-element": { topic: "Arrays", pattern: "Two Pointers", rank: 3, stage: "BEGINNER", starter: true },
  "pascals-triangle": { topic: "Arrays", pattern: "Array Basics", rank: 4, stage: "BEGINNER", starter: true },
  "running-sum-of-1d-array": { topic: "Arrays", pattern: "Prefix Sum", rank: 5, stage: "BEGINNER" },
  "contains-duplicate": { topic: "Arrays", pattern: "Hash Table", rank: 6, stage: "BEGINNER" },
  "merge-sorted-array": { topic: "Arrays", pattern: "Two Pointers", rank: 7, stage: "BEGINNER" },
  "move-zeroes": { topic: "Arrays", pattern: "Two Pointers", rank: 8, stage: "BEGINNER" },
  "best-time-to-buy-and-sell-stock": { topic: "Arrays", pattern: "Greedy", rank: 9, stage: "BEGINNER" },
  "majority-element": { topic: "Arrays", pattern: "Counting", rank: 10, stage: "BEGINNER" },
  "missing-number": { topic: "Arrays", pattern: "Array Basics", rank: 11, stage: "BEGINNER" },
  "single-number": { topic: "Arrays", pattern: "Bit Manipulation", rank: 12, stage: "BEGINNER" },
  "squares-of-a-sorted-array": { topic: "Arrays", pattern: "Two Pointers", rank: 13, stage: "BEGINNER" },
  "maximum-subarray": { topic: "Arrays", pattern: "Kadane / Greedy", rank: 14, stage: "INTERMEDIATE" },
  "sort-colors": { topic: "Arrays", pattern: "Two Pointers", rank: 15, stage: "INTERMEDIATE" },
  "product-of-array-except-self": { topic: "Arrays", pattern: "Prefix Sum", rank: 16, stage: "INTERMEDIATE" },
  "subarray-sum-equals-k": { topic: "Arrays", pattern: "Prefix Sum", rank: 17, stage: "INTERMEDIATE" },
  "rotate-array": { topic: "Arrays", pattern: "Array Basics", rank: 18, stage: "INTERMEDIATE" },
  "merge-intervals": { topic: "Arrays", pattern: "Intervals & Sorting", rank: 19, stage: "INTERMEDIATE" },
  "3sum": { topic: "Arrays", pattern: "Two Pointers", rank: 20, stage: "INTERMEDIATE" },
  "container-with-most-water": { topic: "Arrays", pattern: "Two Pointers", rank: 21, stage: "INTERMEDIATE" },
  "spiral-matrix": { topic: "Arrays", pattern: "Matrix", rank: 22, stage: "ADVANCED" },
  "rotate-image": { topic: "Arrays", pattern: "Matrix", rank: 23, stage: "ADVANCED" },
  "set-matrix-zeroes": { topic: "Arrays", pattern: "Matrix", rank: 24, stage: "ADVANCED" },
  "next-permutation": { topic: "Arrays", pattern: "Two Pointers", rank: 25, stage: "ADVANCED" },
  "trapping-rain-water": { topic: "Arrays", pattern: "Two Pointers", rank: 26, stage: "PROFESSIONAL" },
  "first-missing-positive": { topic: "Arrays", pattern: "Hash Table", rank: 27, stage: "PROFESSIONAL" },
  "median-of-two-sorted-arrays": { topic: "Arrays", pattern: "Binary Search", rank: 28, stage: "PROFESSIONAL" },

  // Strings
  "valid-anagram": { topic: "Strings", pattern: "Hash Table", rank: 1, stage: "BEGINNER", starter: true },
  "valid-palindrome": { topic: "Strings", pattern: "Two Pointers", rank: 2, stage: "BEGINNER", starter: true },
  "reverse-string": { topic: "Strings", pattern: "Two Pointers", rank: 3, stage: "BEGINNER", starter: true },
  "longest-common-prefix": { topic: "Strings", pattern: "String Basics", rank: 4, stage: "BEGINNER" },
  "first-unique-character-in-a-string": { topic: "Strings", pattern: "Hash Table", rank: 5, stage: "BEGINNER" },
  "longest-substring-without-repeating-characters": { topic: "Strings", pattern: "Sliding Window", rank: 12, stage: "INTERMEDIATE" },
  "group-anagrams": { topic: "Strings", pattern: "Hash Table", rank: 13, stage: "INTERMEDIATE" },
  "longest-palindromic-substring": { topic: "Strings", pattern: "Two Pointers", rank: 18, stage: "ADVANCED" },
  "minimum-window-substring": { topic: "Strings", pattern: "Sliding Window", rank: 25, stage: "PROFESSIONAL" },

  // Stack & Queue
  "valid-parentheses": { topic: "Stack & Queue", pattern: "Stack", rank: 1, stage: "BEGINNER", starter: true },
  "implement-queue-using-stacks": { topic: "Stack & Queue", pattern: "Queue", rank: 2, stage: "BEGINNER", starter: true },
  "min-stack": { topic: "Stack & Queue", pattern: "Stack", rank: 5, stage: "INTERMEDIATE" },
  "daily-temperatures": { topic: "Stack & Queue", pattern: "Monotonic Stack", rank: 10, stage: "INTERMEDIATE" },
  "largest-rectangle-in-histogram": { topic: "Stack & Queue", pattern: "Monotonic Stack", rank: 22, stage: "PROFESSIONAL" },

  // Binary Search
  "binary-search": { topic: "Binary Search", pattern: "Binary Search", rank: 1, stage: "BEGINNER", starter: true },
  "search-insert-position": { topic: "Binary Search", pattern: "Binary Search", rank: 2, stage: "BEGINNER", starter: true },
  "first-bad-version": { topic: "Binary Search", pattern: "Binary Search", rank: 3, stage: "BEGINNER", starter: true },
  "find-minimum-in-rotated-sorted-array": { topic: "Binary Search", pattern: "Rotated Array", rank: 12, stage: "INTERMEDIATE" },
  "search-in-rotated-sorted-array": { topic: "Binary Search", pattern: "Rotated Array", rank: 13, stage: "INTERMEDIATE" },

  // Linked List
  "reverse-linked-list": { topic: "Linked List", pattern: "Linked List Pointers", rank: 1, stage: "BEGINNER", starter: true },
  "merge-two-sorted-lists": { topic: "Linked List", pattern: "Two Pointers", rank: 2, stage: "BEGINNER", starter: true },
  "linked-list-cycle": { topic: "Linked List", pattern: "Fast & Slow Pointers", rank: 3, stage: "BEGINNER", starter: true },
  "middle-of-the-linked-list": { topic: "Linked List", pattern: "Fast & Slow Pointers", rank: 4, stage: "BEGINNER" },
  "remove-nth-node-from-end-of-list": { topic: "Linked List", pattern: "Two Pointers", rank: 10, stage: "INTERMEDIATE" },
  "lru-cache": { topic: "Linked List", pattern: "Design", rank: 24, stage: "PROFESSIONAL" },

  // Dynamic Programming
  "climbing-stairs": { topic: "Dynamic Programming", pattern: "1D DP", rank: 1, stage: "BEGINNER", starter: true },
  "fibonacci-number": { topic: "Dynamic Programming", pattern: "1D DP", rank: 2, stage: "BEGINNER", starter: true },
  "min-cost-climbing-stairs": { topic: "Dynamic Programming", pattern: "1D DP", rank: 3, stage: "BEGINNER", starter: true },
  "house-robber": { topic: "Dynamic Programming", pattern: "1D DP", rank: 8, stage: "INTERMEDIATE" },
  "coin-change": { topic: "Dynamic Programming", pattern: "Subsequences DP", rank: 14, stage: "INTERMEDIATE" },
  "longest-increasing-subsequence": { topic: "Dynamic Programming", pattern: "LIS", rank: 18, stage: "ADVANCED" },
  "longest-common-subsequence": { topic: "Dynamic Programming", pattern: "Strings DP", rank: 19, stage: "ADVANCED" },
  "edit-distance": { topic: "Dynamic Programming", pattern: "Strings DP", rank: 25, stage: "PROFESSIONAL" },

  // Trees & Graphs
  "maximum-depth-of-binary-tree": { topic: "Trees", pattern: "DFS", rank: 1, stage: "BEGINNER", starter: true },
  "invert-binary-tree": { topic: "Trees", pattern: "DFS", rank: 2, stage: "BEGINNER", starter: true },
  "binary-tree-inorder-traversal": { topic: "Trees", pattern: "Traversal", rank: 3, stage: "BEGINNER", starter: true },
  "binary-tree-level-order-traversal": { topic: "Trees", pattern: "BFS", rank: 10, stage: "INTERMEDIATE" },
  "number-of-islands": { topic: "Graphs", pattern: "DFS", rank: 1, stage: "INTERMEDIATE", starter: true },
  "clone-graph": { topic: "Graphs", pattern: "BFS", rank: 5, stage: "INTERMEDIATE" },
  "course-schedule": { topic: "Graphs", pattern: "Topological Sort", rank: 12, stage: "ADVANCED" },
};

const TOPIC_NORMALIZE_MAP: Record<string, string> = {
  array: "Arrays",
  matrix: "Arrays",
  "prefix sum": "Arrays",
  "two pointers": "Arrays",
  "sliding window": "Arrays",
  sorting: "Arrays",
  string: "Strings",
  "string matching": "Strings",
  "rolling hash": "Strings",
  "hash table": "Hashing",
  "hash function": "Hashing",
  counting: "Hashing",
  "linked list": "Linked List",
  "doubly-linked list": "Linked List",
  stack: "Stack & Queue",
  queue: "Stack & Queue",
  "monotonic stack": "Stack & Queue",
  "monotonic queue": "Stack & Queue",
  "binary search": "Binary Search",
  tree: "Trees",
  "binary tree": "Trees",
  "binary search tree": "Trees",
  graph: "Graphs",
  "breadth-first search": "Graphs",
  "depth-first search": "Graphs",
  "topological sort": "Graphs",
  "union find": "Graphs",
  "shortest path": "Graphs",
  "minimum spanning tree": "Graphs",
  "dynamic programming": "Dynamic Programming",
  memoization: "Dynamic Programming",
  greedy: "Greedy",
  "heap (priority queue)": "Heaps",
  recursion: "Recursion & Backtracking",
  backtracking: "Recursion & Backtracking",
  "divide and conquer": "Recursion & Backtracking",
  trie: "Trie",
  "bit manipulation": "Math & Bit Manipulation",
  bitmask: "Math & Bit Manipulation",
  math: "Math & Bit Manipulation",
  "number theory": "Math & Bit Manipulation",
  geometry: "Math & Bit Manipulation",
  combinatorics: "Math & Bit Manipulation",
};

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/^\d+[-_.\s]*/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function walkFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function extractLeetcodeUrl(content: string): string | undefined {
  const match = content.match(/https?:\/\/leetcode\.com\/problems\/([a-z0-9-]+)\/?/i);
  return match ? `https://leetcode.com/problems/${match[1]}/` : undefined;
}

function normalizeFolderTopic(raw: string): string {
  const s = raw.toLowerCase();
  if (s.includes("matrix") || s.includes("array")) return "Arrays";
  if (s.includes("string")) return "Strings";
  if (s.includes("linked") || s.includes("list")) return "Linked List";
  if (s.includes("dp") || s.includes("dynamic") || s.includes("stock") || s.includes("lis") || s.includes("subsequence"))
    return "Dynamic Programming";
  if (s.includes("tree") || s.includes("bst")) return "Trees";
  if (s.includes("graph") || s.includes("bfs") || s.includes("dfs")) return "Graphs";
  if (s.includes("stack") || s.includes("queue")) return "Stack & Queue";
  if (s.includes("heap") || s.includes("priority")) return "Heaps";
  if (s.includes("binary search") || s.includes("search")) return "Binary Search";
  if (s.includes("greedy")) return "Greedy";
  if (s.includes("recursion") || s.includes("backtrack")) return "Recursion & Backtracking";
  if (s.includes("bit") || s.includes("math")) return "Math & Bit Manipulation";
  if (s.includes("trie")) return "Trie";
  if (s.includes("hash")) return "Hashing";
  return "Arrays";
}

function pickPrimaryPattern(tags: string[], topic: string, title: string): string {
  const lowerTags = tags.map((t) => t.toLowerCase());
  const priorityPatterns: Array<[string, string]> = [
    ["sliding window", "Sliding Window"],
    ["two pointers", "Two Pointers"],
    ["prefix sum", "Prefix Sum"],
    ["monotonic stack", "Monotonic Stack"],
    ["monotonic queue", "Monotonic Queue"],
    ["binary search", "Binary Search"],
    ["topological sort", "Topological Sort"],
    ["union find", "Union Find"],
    ["shortest path", "Shortest Path"],
    ["minimum spanning tree", "MST"],
    ["backtracking", "Backtracking"],
    ["matrix", "Matrix"],
    ["hash table", "Hash Table"],
    ["counting", "Counting"],
    ["greedy", "Greedy"],
    ["heap (priority queue)", "Heap"],
    ["breadth-first search", "BFS"],
    ["depth-first search", "DFS"],
    ["divide and conquer", "Divide & Conquer"],
    ["memoization", "Memoization"],
    ["bitmask", "Bitmask DP"],
    ["rolling hash", "Rolling Hash"],
    ["string matching", "String Matching"],
    ["segment tree", "Segment Tree"],
    ["sorting", "Intervals & Sorting"],
    ["stack", "Stack"],
    ["queue", "Queue"],
  ];

  for (const [key, label] of priorityPatterns) {
    if (lowerTags.includes(key)) return label;
  }

  const t = title.toLowerCase();
  if (t.includes("interval")) return "Intervals & Sorting";
  if (t.includes("subarray") || t.includes("substring")) return "Sliding Window";
  if (t.includes("palindrome")) return "Two Pointers";
  if (t.includes("matrix") || t.includes("grid")) return "Matrix";
  if (t.includes("anagram") || t.includes("duplicate")) return "Hash Table";
  if (t.includes("stair") || t.includes("robber") || t.includes("knapsack")) return "1D DP";
  if (t.includes("subsequence")) return "Subsequences DP";
  if (t.includes("cycle") || t.includes("middle")) return "Fast & Slow Pointers";
  if (t.includes("stock")) return "Greedy";

  if (topic === "Arrays") return "Array Basics";
  if (topic === "Strings") return "String Basics";
  if (topic === "Dynamic Programming") return "1D DP";
  if (topic === "Trees") return "DFS";
  if (topic === "Graphs") return "BFS";
  if (topic === "Linked List") return "Linked List Pointers";
  if (topic === "Hashing") return "Hash Table";
  if (topic === "Binary Search") return "Binary Search";
  return tags[0] || topic;
}

function normalizePatterns(tags: string[], primaryPattern: string): string[] {
  const mapped = new Set<string>([primaryPattern]);
  for (const tag of tags) {
    const clean = tag.trim();
    if (!clean || clean.toLowerCase() === "others") continue;
    mapped.add(clean === "Heap (Priority Queue)" ? "Heap" : clean === "Sorting" ? "Intervals & Sorting" : clean);
  }
  return Array.from(mapped).slice(0, 6);
}

function pickPrimaryTopic(tags: string[], fallbackTopic: string): string {
  // Prefer concrete data-structure / algorithm topic over generic tags
  const preferredOrder = [
    "dynamic programming",
    "graph",
    "tree",
    "binary tree",
    "binary search tree",
    "trie",
    "linked list",
    "stack",
    "queue",
    "monotonic stack",
    "binary search",
    "heap (priority queue)",
    "backtracking",
    "recursion",
    "greedy",
    "string",
    "array",
    "matrix",
    "hash table",
    "bit manipulation",
    "math",
  ];
  const lower = tags.map((t) => t.toLowerCase());
  for (const key of preferredOrder) {
    if (lower.includes(key) && TOPIC_NORMALIZE_MAP[key]) {
      return TOPIC_NORMALIZE_MAP[key];
    }
  }
  return fallbackTopic || "Arrays";
}

function inferErrorFocusTags(topic: string, difficulty: Difficulty): string[] {
  const tags = ["LOGIC_EDGE_CASE"];
  if (topic === "Dynamic Programming" || topic === "Graphs" || difficulty !== "EASY") {
    tags.push("TLE_COMPLEXITY", "WRONG_APPROACH");
  }
  if (topic === "Arrays" || topic === "Strings" || topic === "Linked List") {
    tags.push("RUNTIME_ERROR");
  }
  if (difficulty === "EASY") tags.push("SYNTAX");
  return Array.from(new Set(tags));
}

function computeStageAndScore(
  q: {
    difficulty: Difficulty;
    acceptanceRate?: number;
    companyFrequency: number;
    sheetTags: string[];
    patterns: string[];
  }
): { stage: LearningStage; rawScore: number } {
  const acc = q.acceptanceRate ?? (q.difficulty === "EASY" ? 55 : q.difficulty === "MEDIUM" ? 42 : 30);
  const hasProPattern = q.patterns.some((p) =>
    ["Segment Tree", "Bitmask DP", "Minimum Spanning Tree", "Topological Sort", "Union Find", "Monotonic Queue", "Shortest Path"].includes(p)
  );
  const freqBonus = Math.min(20, q.companyFrequency * 12);
  const sheetBonus = q.sheetTags.length > 0 ? 10 : 0;

  if (q.difficulty === "EASY") {
    if (acc >= 46 || q.sheetTags.includes("STRIVER_A2Z")) {
      return { stage: "BEGINNER", rawScore: 100 - acc - freqBonus };
    }
    return { stage: "INTERMEDIATE", rawScore: 220 - acc - freqBonus - sheetBonus };
  }
  if (q.difficulty === "MEDIUM") {
    if (acc >= 50 && !hasProPattern) {
      return { stage: "INTERMEDIATE", rawScore: 300 - acc - freqBonus - sheetBonus };
    }
    return { stage: "ADVANCED", rawScore: 420 - acc - freqBonus - sheetBonus };
  }
  // HARD
  return {
    stage: hasProPattern || acc < 35 ? "PROFESSIONAL" : "ADVANCED",
    rawScore: 550 - acc - freqBonus - sheetBonus,
  };
}

function buildLanguageLadder(): NormalizedQuestion[] {
  const steps: Array<{ slug: string; title: string; topic: string; pattern: string; difficulty: Difficulty; stage: LearningStage }> = [
    // Level 1: Basics
    { slug: "lang-io-and-variables", title: "1. Input, Output & Variable Swapping", topic: "Basics", pattern: "Variables & I/O", difficulty: "EASY", stage: "BEGINNER" },
    { slug: "lang-arithmetic-expressions", title: "2. Arithmetic & Type Conversion Drill", topic: "Basics", pattern: "Variables & I/O", difficulty: "EASY", stage: "BEGINNER" },
    { slug: "lang-even-odd-conditionals", title: "3. Even / Odd & Conditionals", topic: "Basics", pattern: "Conditionals", difficulty: "EASY", stage: "BEGINNER" },
    { slug: "lang-max-of-three", title: "4. Maximum of Three Numbers", topic: "Basics", pattern: "Conditionals", difficulty: "EASY", stage: "BEGINNER" },
    // Level 2: Loops & Logic
    { slug: "lang-sum-of-n", title: "5. Sum of First N Natural Numbers", topic: "Loops", pattern: "Loops", difficulty: "EASY", stage: "BEGINNER" },
    { slug: "lang-count-digits", title: "6. Count & Sum Digits of a Number", topic: "Loops", pattern: "Loops", difficulty: "EASY", stage: "BEGINNER" },
    { slug: "lang-reverse-digits", title: "7. Reverse an Integer", topic: "Loops", pattern: "Loops", difficulty: "EASY", stage: "BEGINNER" },
    { slug: "lang-palindrome-number", title: "8. Check Palindrome Number", topic: "Loops", pattern: "Loops", difficulty: "EASY", stage: "BEGINNER" },
    // Level 3: Functions & Math
    { slug: "lang-factorial-ncr", title: "9. Factorial & Binomial nCr Function", topic: "Functions", pattern: "Functions", difficulty: "EASY", stage: "BEGINNER" },
    { slug: "lang-prime-check", title: "10. Prime Number Check (Optimized)", topic: "Functions", pattern: "Functions", difficulty: "EASY", stage: "INTERMEDIATE" },
    { slug: "lang-fibonacci-series", title: "11. Fibonacci Series Generator", topic: "Functions", pattern: "Functions", difficulty: "EASY", stage: "INTERMEDIATE" },
    { slug: "lang-gcd-lcm", title: "12. GCD & LCM (Euclidean Algorithm)", topic: "Functions", pattern: "Functions", difficulty: "EASY", stage: "INTERMEDIATE" },
    // Level 4: Arrays & Lists
    { slug: "lang-second-largest", title: "13. Min, Max & Second Largest Element", topic: "Arrays", pattern: "Array Basics", difficulty: "EASY", stage: "INTERMEDIATE" },
    { slug: "lang-reverse-array-inplace", title: "14. Reverse Array In-Place", topic: "Arrays", pattern: "Two Pointers", difficulty: "EASY", stage: "INTERMEDIATE" },
    { slug: "lang-frequency-counter", title: "15. Frequency Map & Counting Drill", topic: "Hashing", pattern: "Hash Table", difficulty: "EASY", stage: "INTERMEDIATE" },
    { slug: "lang-deduplicate-sorted", title: "16. Deduplicate Sorted List In-Place", topic: "Arrays", pattern: "Two Pointers", difficulty: "EASY", stage: "INTERMEDIATE" },
    // Level 5: Strings & HashMaps
    { slug: "lang-reverse-words", title: "17. Reverse Words in a Sentence", topic: "Strings", pattern: "String Basics", difficulty: "MEDIUM", stage: "ADVANCED" },
    { slug: "lang-string-normalization", title: "18. String Parsing & Normalization Drill", topic: "Strings", pattern: "String Basics", difficulty: "EASY", stage: "ADVANCED" },
    { slug: "lang-first-unique-char", title: "19. First Non-Repeating Character", topic: "Hashing", pattern: "Hash Table", difficulty: "EASY", stage: "ADVANCED" },
    { slug: "lang-group-anagrams-drill", title: "20. Group Anagrams Using HashMaps", topic: "Hashing", pattern: "Hash Table", difficulty: "MEDIUM", stage: "ADVANCED" },
    // Level 6: Recursion & Optimization
    { slug: "lang-recursion-base-case-drill", title: "21. Recursion Base Cases & Call Stack", topic: "Recursion & Backtracking", pattern: "Recursion", difficulty: "MEDIUM", stage: "PROFESSIONAL" },
    { slug: "lang-binary-search-template", title: "22. Generic Binary Search Template", topic: "Binary Search", pattern: "Binary Search", difficulty: "MEDIUM", stage: "PROFESSIONAL" },
    { slug: "lang-sorting-custom-comparators", title: "23. Custom Sorting & Lambda Comparators", topic: "Greedy", pattern: "Intervals & Sorting", difficulty: "MEDIUM", stage: "PROFESSIONAL" },
    { slug: "lang-two-pointer-memory-drill", title: "24. In-Place Mutation & Reference Safety", topic: "Arrays", pattern: "Two Pointers", difficulty: "MEDIUM", stage: "PROFESSIONAL" },
  ];

  return steps.map((s, idx) => {
    const noteSlug = `note-${slugify(s.topic === "Basics" || s.topic === "Loops" || s.topic === "Functions" ? "Arrays" : s.topic)}`;
    return {
      slug: s.slug,
      title: s.title,
      track: "LANGUAGE",
      supportedLanguages: ["PYTHON", "CPP", "JAVASCRIPT"],
      difficulty: s.difficulty,
      learningStage: s.stage,
      orderRank: idx + 1,
      topic: s.topic,
      pattern: s.pattern,
      patterns: [s.pattern],
      companyFrequency: 0,
      isStarter: idx < 4,
      sheetTags: ["LANGUAGE_CORE"],
      sheetOrder: { LANGUAGE_CORE: idx + 1 },
      companyTags: [],
      errorFocusTags: ["SYNTAX", "RUNTIME_ERROR", "LOGIC_EDGE_CASE"],
      conceptNoteSlug: noteSlug,
      noteLinksByLanguage: {
        python: `${noteSlug}-python`,
        cpp: `${noteSlug}-cpp`,
        js: `${noteSlug}-js`,
      },
      referenceSolutions: {},
      source: "CURATED_LANG",
    };
  });
}

function buildCuratedNotes(): NormalizedNote[] {
  const topics: Array<{ topic: string; pattern: string; summary: string; pyTip: string; cppTip: string; jsTip: string }> = [
    { topic: "Arrays", pattern: "Two Pointers", summary: "Start with single-pass loops, then learn Hash Table lookups, Two Pointers, Prefix Sums, and Sliding Window to drop O(n^2) to O(n).", pyTip: "Use `enumerate(nums)`, slicing carefully, and `dict` for O(1) lookups.", cppTip: "Use `vector<int>` with bounds checks and `unordered_map` for frequency counting.", jsTip: "Prefer `new Map()` over plain objects for integer keys and pass numeric comparators to `.sort()`." },
    { topic: "Strings", pattern: "Sliding Window", summary: "Most string problems combine frequency counting, Two Pointers, or Sliding Window.", pyTip: "Build strings via `''.join(list)` instead of `+=` inside loops.", cppTip: "Use `std::string` and check index bounds before accessing `s[i]`.", jsTip: "Avoid repeated string concatenation or `.slice()` in tight loops." },
    { topic: "Hashing", pattern: "Hash Table", summary: "Trade O(n) space for O(1) average lookup to avoid nested loops.", pyTip: "Use `set()` and `collections.Counter` instead of `x in list`.", cppTip: "Use `unordered_set` / `unordered_map` and check `.count(x)` before indexing.", jsTip: "Prefer `Set` and `Map` over repeated `Array.includes()`." },
    { topic: "Binary Search", pattern: "Binary Search", summary: "Halve the search space each iteration with `mid = low + (high - low) // 2`.", pyTip: "Use `bisect_left` / `bisect_right` when appropriate.", cppTip: "Never write `(low + high) / 2` to avoid signed int overflow.", jsTip: "Always wrap with `Math.floor((low + high) / 2)`." },
    { topic: "Linked List", pattern: "Fast & Slow Pointers", summary: "Dummy heads and fast/slow pointers eliminate most null-pointer edge cases.", pyTip: "Check `while fast and fast.next:` before `fast.next.next`.", cppTip: "Always guard `node != nullptr` before dereferencing `->next`.", jsTip: "Verify `curr !== null && curr.next !== null` before rewiring." },
    { topic: "Stack & Queue", pattern: "Monotonic Stack", summary: "Stacks handle matching brackets and next-greater-element problems in O(n).", pyTip: "Check `if stack:` before `stack[-1]` or `stack.pop()`.", cppTip: "Check `if (!st.empty())` before `st.top()`.", jsTip: "Check `stack.length > 0` before popping." },
    { topic: "Trees", pattern: "DFS", summary: "Use recursive DFS for heights/paths and queue BFS for level-order traversals.", pyTip: "Use `collections.deque` for O(1) `popleft()` in BFS.", cppTip: "Use `std::queue<TreeNode*>` for BFS.", jsTip: "Track a head index instead of repeated `shift()` in large BFS queues." },
    { topic: "Graphs", pattern: "BFS", summary: "Always mark nodes visited upon enqueueing to prevent cycles and TLE.", pyTip: "Store adjacency lists with `defaultdict(list)`.", cppTip: "Use `vector<vector<int>> adj(n)` and `vector<bool> vis(n, false)`.", jsTip: "Use `Map` for adjacency lists and `Set` for visited nodes." },
    { topic: "Dynamic Programming", pattern: "1D DP", summary: "Define the state, base case, and transition recurrence; memoize first, then tabulate.", pyTip: "Use `[[0]*m for _ in range(n)]` (never `[[0]*m]*n`).", cppTip: "Use `long long` when counts/sums can overflow 32-bit `int`.", jsTip: "Use `Array.from({ length: n }, () => Array(m).fill(-1))`." },
    { topic: "Greedy", pattern: "Intervals & Sorting", summary: "Sort by end time or key first, then pick the locally optimal non-conflicting choice.", pyTip: "Sort with `key=lambda x: x[1]`.", cppTip: "Comparators in `std::sort` must use strict `<`, never `<=`.", jsTip: "Always pass `(a, b) => a[1] - b[1]` to `.sort()`." },
    { topic: "Heaps", pattern: "Heap", summary: "Heaps solve Top-K and streaming problems in O(n log k).", pyTip: "`heapq` is a min-heap; push `-x` for max-heap behavior.", cppTip: "`priority_queue<int>` is a max-heap by default.", jsTip: "Use a binary heap helper for large N." },
    { topic: "Recursion & Backtracking", pattern: "Backtracking", summary: "Follow the template: choose → explore → undo.", pyTip: "Append a copy `path[:]` to results.", cppTip: "`push_back` before recursing, `pop_back` after.", jsTip: "Save `[...path]` snapshots to results." },
    { topic: "Math & Bit Manipulation", pattern: "Bit Manipulation", summary: "XOR cancels duplicates (`a ^ a == 0`), and `n & (n - 1)` clears the lowest set bit.", pyTip: "Mask with `0xFFFFFFFF` for 32-bit unsigned behavior.", cppTip: "Use `1LL << k` to avoid 32-bit shift overflow.", jsTip: "JS bitwise operators coerce to 32-bit signed integers." },
    { topic: "Trie", pattern: "Trie", summary: "Share string prefixes in a tree for O(L) prefix search.", pyTip: "Use a `dict` of children and `is_end` boolean.", cppTip: "Use `Node* children[26]` for lowercase letters.", jsTip: "Use a `Map` on each Trie node." },
    { topic: "Two Pointers & Sliding Window", pattern: "Sliding Window", summary: "Keep pointers moving monotonically for O(n) window scans.", pyTip: "Shrink the left pointer in a `while` loop when invalid.", cppTip: "Maintain running counters outside the loop.", jsTip: "Update the answer only when the window is valid." },
  ];

  const notes: NormalizedNote[] = [];
  for (const item of topics) {
    const baseSlug = `note-${slugify(item.topic)}`;
    notes.push({
      slug: baseSlug,
      title: `${item.topic} — Concept & Pattern Guide`,
      topic: item.topic,
      pattern: item.pattern,
      language: "ALL",
      summary: item.summary,
      markdown: `## ${item.topic} Core Concept\n\n${item.summary}\n\n### Language Tips\n- **Python:** ${item.pyTip}\n- **C++:** ${item.cppTip}\n- **JavaScript:** ${item.jsTip}\n`,
    });
    notes.push({ slug: `${baseSlug}-python`, title: `${item.topic} in Python`, topic: item.topic, pattern: item.pattern, language: "PYTHON", summary: item.pyTip, markdown: `## ${item.topic} (Python)\n\n${item.summary}\n\n### Tip\n${item.pyTip}\n` });
    notes.push({ slug: `${baseSlug}-cpp`, title: `${item.topic} in C++`, topic: item.topic, pattern: item.pattern, language: "CPP", summary: item.cppTip, markdown: `## ${item.topic} (C++)\n\n${item.summary}\n\n### Tip\n${item.cppTip}\n` });
    notes.push({ slug: `${baseSlug}-js`, title: `${item.topic} in JavaScript`, topic: item.topic, pattern: item.pattern, language: "JAVASCRIPT", summary: item.jsTip, markdown: `## ${item.topic} (JavaScript)\n\n${item.summary}\n\n### Tip\n${item.jsTip}\n` });
  }
  return notes;
}

async function run() {
  const root = process.cwd();
  const sheetsDir = path.join(root, ".agent", "DSA-SHEETS");
  const csvPath = path.join(root, ".agent", "dsa-repos", "dsa-leetcode-questions", "leetcode_question.csv");
  const leetCrackPath = path.join(root, ".agent", "dsa-repos", "LeetCrack", "data", "data.json");
  const companyWiseDir = path.join(root, ".agent", "dsa-repos", "LeetCode-Questions-CompanyWise");

  // Track rich metadata per slug
  const tagMap = new Map<string, Set<string>>();
  const companyMap = new Map<string, Set<string>>();
  const freqMap = new Map<string, number>();
  const bySlug = new Map<string, NormalizedQuestion>();

  const addTag = (slug: string, tag: string) => {
    if (!tag) return;
    if (!tagMap.has(slug)) tagMap.set(slug, new Set());
    tagMap.get(slug)!.add(tag);
  };
  const addCompany = (slug: string, company: string) => {
    if (!company) return;
    const c = company.trim().toLowerCase();
    if (!c) return;
    if (!companyMap.has(slug)) companyMap.set(slug, new Set());
    companyMap.get(slug)!.add(c);
  };

  // 1. Parse LeetCrack/data/data.json (470 companies, 1,811 problems, 70 REAL LeetCode tags!)
  if (fs.existsSync(leetCrackPath)) {
    const raw = JSON.parse(fs.readFileSync(leetCrackPath, "utf8")) as Record<
      string,
      Record<string, Array<{ title?: string; link?: string; difficulty?: string }>>
    >;
    for (const [company, topicsObj] of Object.entries(raw)) {
      for (const [tag, arr] of Object.entries(topicsObj)) {
        for (const q of arr) {
          const url = q.link?.trim();
          const slug = url ? url.split("/").filter(Boolean).pop()?.toLowerCase() : q.title ? slugify(q.title) : "";
          if (!slug) continue;
          addCompany(slug, company);
          if (tag) addTag(slug, tag);

          if (!bySlug.has(slug)) {
            const diffRaw = (q.difficulty ?? "Medium").toUpperCase();
            const difficulty: Difficulty = diffRaw === "EASY" ? "EASY" : diffRaw === "HARD" ? "HARD" : "MEDIUM";
            bySlug.set(slug, {
              slug,
              title: q.title?.trim() || titleFromSlug(slug),
              url,
              track: "DSA",
              supportedLanguages: ["PYTHON", "CPP", "JAVASCRIPT"],
              difficulty,
              learningStage: "INTERMEDIATE",
              orderRank: 999,
              topic: "Arrays",
              pattern: "Array Basics",
              patterns: [],
              companyFrequency: 0,
              isStarter: false,
              sheetTags: [],
              sheetOrder: {},
              companyTags: [],
              errorFocusTags: [],
              noteLinksByLanguage: {},
              referenceSolutions: {},
              source: "LEETCRACK",
            });
          }
        }
      }
    }
    console.log(`Parsed LeetCrack: ${bySlug.size} unique problems with real tags.`);
  }

  // 2. Parse CompanyWise CSVs for real numeric interview frequency scores
  if (fs.existsSync(companyWiseDir)) {
    const csvFiles = fs.readdirSync(companyWiseDir).filter((f) => f.endsWith(".csv"));
    for (const file of csvFiles) {
      const lines = fs.readFileSync(path.join(companyWiseDir, file), "utf8").split(/\r?\n/);
      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        const cols = parseCsvLine(lines[i]);
        if (cols.length < 6) continue;
        const freq = Number.parseFloat(cols[4]) || 0;
        const url = cols[5].trim();
        const slug = url.split("/").filter(Boolean).pop()?.toLowerCase();
        if (!slug) continue;
        const prev = freqMap.get(slug) ?? 0;
        if (freq > prev) freqMap.set(slug, Number(freq.toFixed(3)));
      }
    }
  }

  // 3. Merge leetcode_question.csv for IDs & acceptance rates (DO NOT overwrite real LeetCrack topics!)
  if (fs.existsSync(csvPath)) {
    const lines = fs.readFileSync(csvPath, "utf8").split(/\r?\n/).filter((l) => l.trim().length > 0);
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      if (cols.length < 7) continue;
      const [idStr, title, diffRaw, , companiesRaw, acceptanceRaw, urlRaw] = cols;
      const url = urlRaw.trim();
      const slug = url.split("/").filter(Boolean).pop()?.toLowerCase() || slugify(title);
      if (!slug) continue;

      const acceptanceRate = Number.parseFloat(acceptanceRaw.replace("%", "")) || undefined;
      const leetcodeId = Number.parseInt(idStr, 10) || undefined;
      const difficulty: Difficulty =
        diffRaw.toLowerCase() === "easy" ? "EASY" : diffRaw.toLowerCase() === "hard" ? "HARD" : "MEDIUM";
      if (companiesRaw) {
        for (const c of companiesRaw.split(",")) addCompany(slug, c);
      }

      const existing = bySlug.get(slug);
      if (existing) {
        existing.leetcodeId = existing.leetcodeId ?? leetcodeId;
        existing.acceptanceRate = acceptanceRate ?? existing.acceptanceRate;
        existing.title = title || existing.title;
        existing.difficulty = difficulty;
        existing.url = url || existing.url;
      } else {
        bySlug.set(slug, {
          slug,
          title,
          leetcodeId,
          url,
          track: "DSA",
          supportedLanguages: ["PYTHON", "CPP", "JAVASCRIPT"],
          difficulty,
          learningStage: "INTERMEDIATE",
          orderRank: 999,
          topic: "Arrays",
          pattern: "Array Basics",
          patterns: [],
          acceptanceRate,
          companyFrequency: 0,
          isStarter: false,
          sheetTags: [],
          sheetOrder: {},
          companyTags: [],
          errorFocusTags: [],
          noteLinksByLanguage: {},
          referenceSolutions: {},
          source: "LEETCODE_CSV",
        });
      }
    }
  }

  // 4. Parse primary curated sheets (.agent/DSA-SHEETS/) for sheet tags, sheetOrder & reference solutions
  for (const [folderName, sheetTag] of Object.entries(SHEET_TAG_MAP)) {
    const folderPath = path.join(sheetsDir, folderName);
    const files = walkFiles(folderPath).filter((f) => /\.(cpp|py|js|ts|md)$/i.test(f));
    let order = 1;

    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      const rel = path.relative(folderPath, file);
      const parts = rel.split(path.sep);
      const topicFolder = parts.length > 1 ? parts[0] : "Arrays";
      const content = fs.readFileSync(file, "utf8");
      const lcUrl = extractLeetcodeUrl(content);
      const slug = (lcUrl ? lcUrl.split("/").filter(Boolean).pop() : slugify(path.basename(file)))?.toLowerCase();
      if (!slug || slug.length < 2) continue;

      const snippet = content.slice(0, 1800);
      const existing = bySlug.get(slug);
      if (existing) {
        if (!existing.sheetTags.includes(sheetTag)) {
          existing.sheetTags.push(sheetTag);
          existing.sheetOrder[sheetTag] = order++;
        }
        if (lcUrl && !existing.url) existing.url = lcUrl;
        if (ext === ".cpp" && !existing.referenceSolutions.cpp) existing.referenceSolutions.cpp = snippet;
        if (ext === ".py" && !existing.referenceSolutions.python) existing.referenceSolutions.python = snippet;
        if ((ext === ".js" || ext === ".ts") && !existing.referenceSolutions.js) existing.referenceSolutions.js = snippet;
      } else {
        const folderTopic = normalizeFolderTopic(topicFolder);
        addTag(slug, folderTopic);
        bySlug.set(slug, {
          slug,
          title: titleFromSlug(slug),
          url: lcUrl,
          track: "DSA",
          supportedLanguages: ["PYTHON", "CPP", "JAVASCRIPT"],
          difficulty: sheetTag === "STRIVER_A2Z" ? "EASY" : "MEDIUM",
          learningStage: sheetTag === "STRIVER_A2Z" ? "BEGINNER" : "INTERMEDIATE",
          orderRank: 999,
          topic: folderTopic,
          pattern: folderTopic,
          patterns: [folderTopic],
          companyFrequency: 0,
          isStarter: false,
          sheetTags: [sheetTag],
          sheetOrder: { [sheetTag]: order++ },
          companyTags: [],
          errorFocusTags: [],
          noteLinksByLanguage: {},
          referenceSolutions: {
            ...(ext === ".cpp" ? { cpp: snippet } : {}),
            ...(ext === ".py" ? { python: snippet } : {}),
            ...(ext === ".js" || ext === ".ts" ? { js: snippet } : {}),
          },
          source: "DSA_SHEET",
        });
      }
    }
  }

  // 5. Finalize accurate topic, real patterns[], companyFrequency, notes, and learningStage
  const byTopic = new Map<string, NormalizedQuestion[]>();
  for (const q of bySlug.values()) {
    const rawTags = Array.from(tagMap.get(q.slug) ?? []);
    const curated = CURATED_ORDER_BY_SLUG[q.slug];

    q.topic = curated?.topic ?? pickPrimaryTopic(rawTags, q.topic);
    q.pattern = curated?.pattern ?? pickPrimaryPattern(rawTags, q.topic, q.title);
    q.patterns = normalizePatterns(rawTags, q.pattern);
    q.companyTags = Array.from(companyMap.get(q.slug) ?? []).slice(0, 12);
    q.companyFrequency = freqMap.get(q.slug) ?? 0;
    q.errorFocusTags = inferErrorFocusTags(q.topic, q.difficulty);

    const noteSlug = `note-${slugify(q.topic)}`;
    q.conceptNoteSlug = noteSlug;
    q.noteLinksByLanguage = {
      python: `${noteSlug}-python`,
      cpp: `${noteSlug}-cpp`,
      js: `${noteSlug}-js`,
    };

    const list = byTopic.get(q.topic) ?? [];
    list.push(q);
    byTopic.set(q.topic, list);
  }

  // 6. Compute deterministic Beginner -> Intermediate -> Advanced -> Professional orderRank per topic
  for (const [, list] of byTopic.entries()) {
    const scored = list.map((q) => {
      const curated = CURATED_ORDER_BY_SLUG[q.slug];
      if (curated) {
        q.learningStage = curated.stage;
        q.isStarter = Boolean(curated.starter);
        return { q, sortKey: curated.rank };
      }
      const { stage, rawScore } = computeStageAndScore(q);
      q.learningStage = stage;
      return { q, sortKey: 100 + rawScore };
    });

    scored.sort((a, b) => a.sortKey - b.sortKey);
    scored.forEach((entry, idx) => {
      entry.q.orderRank = idx + 1;
    });
  }

  // 7. Add 24-step Simple-to-Pro Programming Language Track
  for (const langQ of buildLanguageLadder()) {
    bySlug.set(langQ.slug, langQ);
  }

  const questions = Array.from(bySlug.values());
  const notes = buildCuratedNotes();

  const outDir = path.join(root, "new-ml", "data");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "dsa-catalog.json"), JSON.stringify(questions, null, 2), "utf8");
  fs.writeFileSync(path.join(outDir, "dsa-notes.json"), JSON.stringify(notes, null, 2), "utf8");

  const topicCounts: Record<string, number> = {};
  const stageCounts: Record<string, number> = {};
  for (const q of questions) {
    topicCounts[q.topic] = (topicCounts[q.topic] ?? 0) + 1;
    stageCounts[q.learningStage] = (stageCounts[q.learningStage] ?? 0) + 1;
  }
  console.log(`Ingested ${questions.length} unique questions & ${notes.length} notes.`);
  console.log("Stages:", stageCounts);
  console.log("Topics:", topicCounts);

  if (process.env.MONGODB_URI && !process.argv.includes("--json-only")) {
    if (process.env.MONGODB_URI.startsWith("mongodb+srv://")) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
    await mongoose.connect(process.env.MONGODB_URI);
    try {
      const qOps = questions.map((q) => ({
        updateOne: { filter: { slug: q.slug }, update: { $set: q }, upsert: true },
      }));
      const nOps = notes.map((n) => ({
        updateOne: { filter: { slug: n.slug }, update: { $set: n }, upsert: true },
      }));
      if (qOps.length > 0) await DsaQuestion.bulkWrite(qOps, { ordered: false });
      if (nOps.length > 0) await DsaNote.bulkWrite(nOps, { ordered: false });
      console.log(`Synced ${qOps.length} questions and ${nOps.length} notes to MongoDB Atlas.`);
    } finally {
      await mongoose.disconnect();
    }
  } else {
    console.log("Skipped MongoDB sync (--json-only or missing MONGODB_URI).");
  }
}

run().catch((err) => {
  console.error("Ingestion failed:", err);
  process.exit(1);
});
