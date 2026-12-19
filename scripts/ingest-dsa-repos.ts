import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { DsaQuestion, DsaNote } from "../models";

export interface NormalizedQuestion {
  slug: string;
  title: string;
  leetcodeId?: number;
  url?: string;
  track: "DSA" | "LANGUAGE";
  supportedLanguages: ("PYTHON" | "CPP" | "JAVASCRIPT")[];
  difficulty: "EASY" | "MEDIUM" | "HARD";
  topic: string;
  pattern: string;
  acceptanceRate?: number;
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
  source: "DSA_SHEET" | "LEETCODE_CSV" | "CURATED_LANG";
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

function normalizeTopic(raw: string): string {
  const s = raw.toLowerCase();
  if (s.includes("array") || s.includes("matrix")) return "Arrays";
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
  if (s.includes("hash") || s.includes("map")) return "Hashing";
  if (s.includes("two pointer") || s.includes("sliding")) return "Two Pointers & Sliding Window";
  return "Arrays";
}

function inferPattern(topic: string, title: string): string {
  const t = `${topic} ${title}`.toLowerCase();
  if (t.includes("sliding") || t.includes("substring") || t.includes("subarray")) return "Sliding Window";
  if (t.includes("two sum") || t.includes("anagram") || t.includes("hash") || t.includes("duplicate")) return "HashMap";
  if (t.includes("palindrome") || t.includes("two pointer") || t.includes("3sum") || t.includes("water")) return "Two Pointers";
  if (t.includes("binary search") || t.includes("rotated") || t.includes("median")) return "Binary Search";
  if (t.includes("stock") || t.includes("house robber") || t.includes("climb") || t.includes("knapsack") || t.includes("lis"))
    return "Dynamic Programming";
  if (t.includes("dfs") || t.includes("island") || t.includes("tree") || t.includes("path")) return "DFS / BFS";
  if (t.includes("stack") || t.includes("parenthes") || t.includes("next greater")) return "Monotonic Stack";
  if (t.includes("matrix") || t.includes("zero") || t.includes("spiral")) return "Matrix Traversal";
  if (t.includes("interval") || t.includes("merge")) return "Intervals & Sorting";
  if (t.includes("linked") || t.includes("cycle") || t.includes("reverse")) return "Linked List Pointers";
  return `${topic} Core`;
}

function inferErrorFocusTags(topic: string, difficulty: "EASY" | "MEDIUM" | "HARD"): string[] {
  const tags = ["LOGIC_EDGE_CASE"];
  if (topic === "Dynamic Programming" || topic === "Graphs" || difficulty !== "EASY") {
    tags.push("TLE_COMPLEXITY", "WRONG_APPROACH");
  }
  if (topic === "Arrays" || topic === "Strings" || topic === "Linked List") {
    tags.push("RUNTIME_ERROR");
  }
  if (difficulty === "EASY") {
    tags.push("SYNTAX");
  }
  return Array.from(new Set(tags));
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

function buildCuratedNotes(): NormalizedNote[] {
  const topics: Array<{ topic: string; pattern: string; summary: string; pyTip: string; cppTip: string; jsTip: string }> = [
    {
      topic: "Arrays",
      pattern: "HashMap",
      summary: "Use frequency maps or prefix sums to reduce O(n^2) array scans down to O(n).",
      pyTip: "Use `dict` / `collections.Counter` / `enumerate(nums)` and watch out for negative indexing mistakes.",
      cppTip: "Use `unordered_map<int, int>` and check `mp.find(x) != mp.end()` before reading values to avoid accidental inserts.",
      jsTip: "Prefer `new Map()` over plain objects for integer keys and watch out for `.sort()` sorting lexicographically by default.",
    },
    {
      topic: "Strings",
      pattern: "Sliding Window",
      summary: "Maintain a left/right pointer window and expand/shrink to avoid rebuilding substrings.",
      pyTip: "Strings are immutable in Python — build with a `list` and `''.join(...)` instead of `s += ch` inside loops.",
      cppTip: "Use `std::string` indexing safely and prefer `size_t` / `int` bounds checks before comparing.",
      jsTip: "Use array join or pointer indices; avoid repeated `slice()` inside hot loops.",
    },
    {
      topic: "Dynamic Programming",
      pattern: "Dynamic Programming",
      summary: "Define the state clearly, write the recurrence relation, then memoize before tabulating.",
      pyTip: "Use `@lru_cache(None)` or a 2D list `[[0]*m for _ in range(n)]` (never `[[0]*m]*n` which shares row references!).",
      cppTip: "Initialize `vector<vector<int>> dp(n, vector<int>(m, -1))` and guard against integer overflow using `long long`.",
      jsTip: "Use `Array.from({ length: n }, () => Array(m).fill(-1))` so rows are independent.",
    },
    {
      topic: "Linked List",
      pattern: "Linked List Pointers",
      summary: "Use dummy head nodes and fast/slow pointers to eliminate edge-case null crashes.",
      pyTip: "Always check `while fast and fast.next:` before accessing `fast.next.next`.",
      cppTip: "Guard every `->next` dereference with `if (node != nullptr)` to prevent segmentation faults.",
      jsTip: "Check `curr !== null && curr.next !== null` before swapping references.",
    },
    {
      topic: "Trees",
      pattern: "DFS / BFS",
      summary: "Choose recursive DFS for path/height problems and queue-based BFS for level-order traversals.",
      pyTip: "Use `collections.deque` for O(1) `popleft()` in BFS instead of `list.pop(0)`.",
      cppTip: "Use `std::queue<TreeNode*>` for BFS and pass accumulators by reference in DFS.",
      jsTip: "Avoid `array.shift()` in very large BFS queues; track a `head` pointer index.",
    },
    {
      topic: "Graphs",
      pattern: "DFS / BFS",
      summary: "Always maintain a `visited` set/array before pushing neighbors to avoid infinite loops and TLE.",
      pyTip: "Store adjacency lists with `defaultdict(list)` and mark visited when enqueuing.",
      cppTip: "Use `vector<vector<int>> adj(n)` and `vector<bool> vis(n, false)`.",
      jsTip: "Use `new Set()` for visited tracking and `Map` for adjacency lists.",
    },
    {
      topic: "Stack & Queue",
      pattern: "Monotonic Stack",
      summary: "Monotonic stacks solve next-greater/smaller element problems in linear O(n) time.",
      pyTip: "Always check `if stack:` before `stack[-1]` or `stack.pop()`.",
      cppTip: "Always check `if (!st.empty())` before `st.top()`.",
      jsTip: "Check `stack.length > 0` before indexing `stack[stack.length - 1]`.",
    },
    {
      topic: "Binary Search",
      pattern: "Binary Search",
      summary: "Write `mid = low + (high - low) // 2` and verify loop termination invariants (`low <= high` vs `low < high`).",
      pyTip: "Python also provides `bisect_left` and `bisect_right` in the standard library.",
      cppTip: "Avoid `(low + high) / 2` overflow — use `low + (high - low) / 2`.",
      jsTip: "Always wrap division with `Math.floor((low + high) / 2)`.",
    },
    {
      topic: "Recursion & Backtracking",
      pattern: "DFS / BFS",
      summary: "Remember the 3-step template: choose -> explore -> undo (backtrack).",
      pyTip: "Copy mutable state (`path[:]`) when appending a snapshot to `result`.",
      cppTip: "Use `push_back` before recursing and `pop_back` right after returning.",
      jsTip: "Use `[...path]` when saving a valid combination to results.",
    },
    {
      topic: "Two Pointers & Sliding Window",
      pattern: "Two Pointers",
      summary: "Shrink or expand pointers only when the window invariant is violated.",
      pyTip: "Keep loop bounds clean and update the best answer after restoring the invariant.",
      cppTip: "Keep `left` and `right` moving monotonically so total complexity stays O(n).",
      jsTip: "Use `while` inside `for (let right = 0; ...)` to adjust `left`.",
    },
    {
      topic: "Greedy",
      pattern: "Intervals & Sorting",
      summary: "Sort by end time or ratio first, then prove the local choice never blocks a better global answer.",
      pyTip: "Use `intervals.sort(key=lambda x: x[1])` for clean custom sorting.",
      cppTip: "Use a lambda comparator in `sort(v.begin(), v.end(), ...)` and keep it strictly weak-ordering (`<`, never `<=`).",
      jsTip: "Always provide a numeric comparator: `arr.sort((a, b) => a[1] - b[1])`.",
    },
    {
      topic: "Heaps",
      pattern: "Intervals & Sorting",
      summary: "Use a min-heap or max-heap for top-K and streaming median problems in O(n log k).",
      pyTip: "Python `heapq` is a min-heap; push `-val` to simulate a max-heap.",
      cppTip: "C++ `priority_queue<int>` is a max-heap; use `greater<int>` for a min-heap.",
      jsTip: "Implement a small binary heap helper or sort when constraints are tiny.",
    },
    {
      topic: "Math & Bit Manipulation",
      pattern: "Math & Bit Manipulation Core",
      summary: "XOR cancels duplicates (`a ^ a == 0`), and `n & (n - 1)` clears the lowest set bit.",
      pyTip: "Python integers have arbitrary precision, so mask with `0xFFFFFFFF` if simulating 32-bit signed ints.",
      cppTip: "Use `1LL << k` instead of `1 << k` to prevent signed shift overflow.",
      jsTip: "Bitwise operators coerce numbers to 32-bit signed integers in JS.",
    },
    {
      topic: "Hashing",
      pattern: "HashMap",
      summary: "Trade O(n) extra space for O(1) average lookup to beat brute-force nested loops.",
      pyTip: "Use `set()` for membership checks instead of `x in list` which is O(n).",
      cppTip: "Prefer `unordered_set` / `unordered_map` when order is not required.",
      jsTip: "Prefer `Set` / `Map` over repeated `Array.includes()` inside loops.",
    },
    {
      topic: "Trie",
      pattern: "Trie Core",
      summary: "Store shared string prefixes in a tree for fast O(L) prefix search and autocomplete.",
      pyTip: "A clean Trie node can use a `dict` of children and an `is_end` boolean.",
      cppTip: "Use a fixed array `Node* children[26]` for lowercase English words.",
      jsTip: "Use `Map` or plain objects with an `isEnd` flag on each node.",
    },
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
      markdown: `## ${item.topic} Core Concept\n\n${item.summary}\n\n### Language Quick Tips\n- **Python:** ${item.pyTip}\n- **C++:** ${item.cppTip}\n- **JavaScript:** ${item.jsTip}\n`,
    });
    notes.push({
      slug: `${baseSlug}-python`,
      title: `${item.topic} in Python — Syntax & Pitfalls`,
      topic: item.topic,
      pattern: item.pattern,
      language: "PYTHON",
      summary: item.pyTip,
      markdown: `## ${item.topic} (Python)\n\n${item.summary}\n\n### Python Tip\n${item.pyTip}\n`,
    });
    notes.push({
      slug: `${baseSlug}-cpp`,
      title: `${item.topic} in C++ — Syntax & Pitfalls`,
      topic: item.topic,
      pattern: item.pattern,
      language: "CPP",
      summary: item.cppTip,
      markdown: `## ${item.topic} (C++)\n\n${item.summary}\n\n### C++ Tip\n${item.cppTip}\n`,
    });
    notes.push({
      slug: `${baseSlug}-js`,
      title: `${item.topic} in JavaScript — Syntax & Pitfalls`,
      topic: item.topic,
      pattern: item.pattern,
      language: "JAVASCRIPT",
      summary: item.jsTip,
      markdown: `## ${item.topic} (JavaScript)\n\n${item.summary}\n\n### JavaScript Tip\n${item.jsTip}\n`,
    });
  }

  return notes;
}

function buildLanguageExercises(): NormalizedQuestion[] {
  const base: Array<{ slug: string; title: string; topic: string; difficulty: "EASY" | "MEDIUM" }> = [
    { slug: "lang-list-dict-comprehensions", title: "Frequency Map & Grouping Drill", topic: "Hashing", difficulty: "EASY" },
    { slug: "lang-loops-and-conditionals", title: "Loop Invariants & Edge-Case Guards", topic: "Arrays", difficulty: "EASY" },
    { slug: "lang-string-manipulation-drill", title: "String Parsing & Normalization Drill", topic: "Strings", difficulty: "EASY" },
    { slug: "lang-recursion-base-case-drill", title: "Recursion Base Cases & Call Stack", topic: "Recursion & Backtracking", difficulty: "MEDIUM" },
    { slug: "lang-sorting-custom-comparators", title: "Custom Sorting & Lambda Comparators", topic: "Greedy", difficulty: "MEDIUM" },
    { slug: "lang-two-pointer-memory-drill", title: "In-Place Mutation & Reference Safety", topic: "Two Pointers & Sliding Window", difficulty: "EASY" },
  ];

  return base.map((b, idx) => {
    const noteSlug = `note-${slugify(b.topic)}`;
    return {
      slug: b.slug,
      title: b.title,
      track: "LANGUAGE",
      supportedLanguages: ["PYTHON", "CPP", "JAVASCRIPT"],
      difficulty: b.difficulty,
      topic: b.topic,
      pattern: `${b.topic} Fundamentals`,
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

async function run() {
  const root = process.cwd();
  const sheetsDir = path.join(root, ".agent", "DSA-SHEETS");
  const csvPath = path.join(root, ".agent", "dsa-repos", "dsa-leetcode-questions", "leetcode_question.csv");
  const bySlug = new Map<string, NormalizedQuestion>();

  // 1. Parse primary curated sheets (.agent/DSA-SHEETS/)
  for (const [folderName, sheetTag] of Object.entries(SHEET_TAG_MAP)) {
    const folderPath = path.join(sheetsDir, folderName);
    const files = walkFiles(folderPath).filter((f) => /\.(cpp|py|js|ts|md)$/i.test(f));
    let order = 1;

    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      const rel = path.relative(folderPath, file);
      const parts = rel.split(path.sep);
      const topicFolder = parts.length > 1 ? parts[0] : "Arrays";
      const fileBase = path.basename(file);
      const content = fs.readFileSync(file, "utf8");
      const lcUrl = extractLeetcodeUrl(content);
      const slugFromUrl = lcUrl ? lcUrl.split("/").filter(Boolean).pop() : undefined;
      const slug = slugFromUrl || slugify(fileBase);
      if (!slug || slug.length < 2) continue;

      const existing = bySlug.get(slug);
      const topic = normalizeTopic(topicFolder);
      const noteSlug = `note-${slugify(topic)}`;

      const snippet = content.slice(0, 1800);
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
        const title = titleFromSlug(slug);
        const difficulty: "EASY" | "MEDIUM" | "HARD" =
          sheetTag === "STRIVER_DP" ? "MEDIUM" : sheetTag === "STRIVER_A2Z" ? "EASY" : "MEDIUM";
        bySlug.set(slug, {
          slug,
          title,
          url: lcUrl,
          track: "DSA",
          supportedLanguages: ["PYTHON", "CPP", "JAVASCRIPT"],
          difficulty,
          topic,
          pattern: inferPattern(topic, title),
          sheetTags: [sheetTag],
          sheetOrder: { [sheetTag]: order++ },
          companyTags: [],
          errorFocusTags: inferErrorFocusTags(topic, difficulty),
          conceptNoteSlug: noteSlug,
          noteLinksByLanguage: {
            python: `${noteSlug}-python`,
            cpp: `${noteSlug}-cpp`,
            js: `${noteSlug}-js`,
          },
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

  // 2. Parse extra pool from leetcode_question.csv
  if (fs.existsSync(csvPath)) {
    const raw = fs.readFileSync(csvPath, "utf8");
    const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      if (cols.length < 7) continue;
      const [idStr, title, diffRaw, qType, companiesRaw, acceptanceRaw, urlRaw] = cols;
      const url = urlRaw.trim();
      const slugFromUrl = url.split("/").filter(Boolean).pop();
      const slug = slugFromUrl ? slugFromUrl.toLowerCase() : slugify(title);
      if (!slug) continue;

      const difficulty: "EASY" | "MEDIUM" | "HARD" =
        diffRaw.toLowerCase() === "easy"
          ? "EASY"
          : diffRaw.toLowerCase() === "hard"
            ? "HARD"
            : "MEDIUM";
      const companies = companiesRaw
        ? companiesRaw
            .split(",")
            .map((c) => c.trim().toLowerCase())
            .filter(Boolean)
            .slice(0, 12)
        : [];
      const acceptanceRate = Number.parseFloat(acceptanceRaw.replace("%", "")) || undefined;
      const leetcodeId = Number.parseInt(idStr, 10) || undefined;
      const topic = normalizeTopic(qType || title);
      const noteSlug = `note-${slugify(topic)}`;

      const existing = bySlug.get(slug);
      if (existing) {
        existing.leetcodeId = existing.leetcodeId ?? leetcodeId;
        existing.title = title || existing.title;
        existing.difficulty = difficulty;
        existing.acceptanceRate = acceptanceRate;
        existing.url = url || existing.url;
        existing.companyTags = Array.from(new Set([...existing.companyTags, ...companies]));
        existing.errorFocusTags = inferErrorFocusTags(existing.topic, difficulty);
      } else {
        bySlug.set(slug, {
          slug,
          title,
          leetcodeId,
          url,
          track: "DSA",
          supportedLanguages: ["PYTHON", "CPP", "JAVASCRIPT"],
          difficulty,
          topic,
          pattern: inferPattern(topic, title),
          acceptanceRate,
          sheetTags: [],
          sheetOrder: {},
          companyTags: companies,
          errorFocusTags: inferErrorFocusTags(topic, difficulty),
          conceptNoteSlug: noteSlug,
          noteLinksByLanguage: {
            python: `${noteSlug}-python`,
            cpp: `${noteSlug}-cpp`,
            js: `${noteSlug}-js`,
          },
          referenceSolutions: {},
          source: "LEETCODE_CSV",
        });
      }
    }
  }

  // 3. Add curated language fundamentals track
  for (const langQ of buildLanguageExercises()) {
    if (!bySlug.has(langQ.slug)) {
      bySlug.set(langQ.slug, langQ);
    }
  }

  const questions = Array.from(bySlug.values());
  const notes = buildCuratedNotes();

  const outDir = path.join(root, "new-ml", "data");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "dsa-catalog.json"), JSON.stringify(questions, null, 2), "utf8");
  fs.writeFileSync(path.join(outDir, "dsa-notes.json"), JSON.stringify(notes, null, 2), "utf8");

  const sheetCount = questions.filter((q) => q.sheetTags.length > 0).length;
  console.log(
    `Ingested ${questions.length} unique questions (${sheetCount} in sheets/tracks) and ${notes.length} notes -> new-ml/data/`
  );

  // 4. Optional MongoDB upsert when MONGODB_URI is available
  if (process.env.MONGODB_URI && !process.argv.includes("--json-only")) {
    if (process.env.MONGODB_URI.startsWith("mongodb+srv://")) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
    await mongoose.connect(process.env.MONGODB_URI);
    try {
      const qOps = questions.map((q) => ({
        updateOne: {
          filter: { slug: q.slug },
          update: { $set: q },
          upsert: true,
        },
      }));
      const nOps = notes.map((n) => ({
        updateOne: {
          filter: { slug: n.slug },
          update: { $set: n },
          upsert: true,
        },
      }));
      if (qOps.length > 0) await DsaQuestion.bulkWrite(qOps, { ordered: false });
      if (nOps.length > 0) await DsaNote.bulkWrite(nOps, { ordered: false });
      console.log(`Synced ${qOps.length} questions and ${nOps.length} notes to MongoDB.`);
    } finally {
      await mongoose.disconnect();
    }
  } else {
    console.log("Skipped MongoDB sync (no MONGODB_URI or --json-only passed).");
  }
}

run().catch((err) => {
  console.error("Ingestion failed:", err);
  process.exit(1);
});
