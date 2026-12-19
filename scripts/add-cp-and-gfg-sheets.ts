import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { DsaQuestion, DsaNote } from "../models";
import type { NormalizedNote, NormalizedQuestion } from "./ingest-dsa-repos";

type Difficulty = "EASY" | "MEDIUM" | "HARD";
type Stage = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "PROFESSIONAL";

interface CpEntry {
  slug: string;
  title: string;
  url: string;
  rating: number;
  topic: string;
  pattern: string;
  patterns: string[];
  isStarter?: boolean;
}

const CP31_PROBLEMS: CpEntry[] = [
  // Rating 800 — Beginner / Newbie (Classic CP-31 800)
  { slug: "cf-1903a-halloumi-boxes", title: "[800] Halloumi Boxes", url: "https://codeforces.com/problemset/problem/1903/A", rating: 800, topic: "Arrays", pattern: "Sorting", patterns: ["Sorting", "Greedy", "CP-800"], isStarter: true },
  { slug: "cf-1901a-line-trip", title: "[800] Line Trip", url: "https://codeforces.com/problemset/problem/1901/A", rating: 800, topic: "Arrays", pattern: "Greedy", patterns: ["Greedy", "Math", "CP-800"], isStarter: true },
  { slug: "cf-1900a-cover-in-water", title: "[800] Cover in Water", url: "https://codeforces.com/problemset/problem/1900/A", rating: 800, topic: "Strings", pattern: "Greedy", patterns: ["Greedy", "Implementation", "CP-800"], isStarter: true },
  { slug: "cf-1899a-game-with-integers", title: "[800] Game with Integers", url: "https://codeforces.com/problemset/problem/1899/A", rating: 800, topic: "Math & Bit Manipulation", pattern: "Math", patterns: ["Math", "Game Theory", "CP-800"] },
  { slug: "cf-1896a-jagged-swaps", title: "[800] Jagged Swaps", url: "https://codeforces.com/problemset/problem/1896/A", rating: 800, topic: "Arrays", pattern: "Array Basics", patterns: ["Array Basics", "Sorting", "CP-800"] },
  { slug: "cf-1890a-doremys-paint-3", title: "[800] Doremy's Paint 3", url: "https://codeforces.com/problemset/problem/1890/A", rating: 800, topic: "Hashing", pattern: "Hash Table", patterns: ["Hash Table", "Constructive", "CP-800"] },
  { slug: "cf-1881a-dont-try-to-count", title: "[800] Don't Try to Count", url: "https://codeforces.com/problemset/problem/1881/A", rating: 800, topic: "Strings", pattern: "Brute Force", patterns: ["Brute Force", "String Basics", "CP-800"] },
  { slug: "cf-1878a-how-much-does-daytona-cost", title: "[800] How Much Does Daytona Cost?", url: "https://codeforces.com/problemset/problem/1878/A", rating: 800, topic: "Arrays", pattern: "Array Basics", patterns: ["Greedy", "Array Basics", "CP-800"] },
  { slug: "cf-1877a-goals-of-victory", title: "[800] Goals of Victory", url: "https://codeforces.com/problemset/problem/1877/A", rating: 800, topic: "Math & Bit Manipulation", pattern: "Math", patterns: ["Math", "CP-800"] },
  { slug: "cf-1873c-target-practice", title: "[800] Target Practice", url: "https://codeforces.com/problemset/problem/1873/C", rating: 800, topic: "Arrays", pattern: "Matrix", patterns: ["Matrix", "Implementation", "CP-800"] },
  { slug: "cf-1866a-ambitious-kid", title: "[800] Ambitious Kid", url: "https://codeforces.com/problemset/problem/1866/A", rating: 800, topic: "Arrays", pattern: "Math", patterns: ["Math", "Array Basics", "CP-800"] },
  { slug: "cf-1859a-united-we-stand", title: "[800] United We Stand", url: "https://codeforces.com/problemset/problem/1859/A", rating: 800, topic: "Arrays", pattern: "Constructive", patterns: ["Constructive", "Sorting", "CP-800"] },
  { slug: "cf-1858a-buttons", title: "[800] Buttons", url: "https://codeforces.com/problemset/problem/1858/A", rating: 800, topic: "Math & Bit Manipulation", pattern: "Game Theory", patterns: ["Game Theory", "Greedy", "CP-800"] },
  { slug: "cf-1857a-array-coloring", title: "[800] Array Coloring", url: "https://codeforces.com/problemset/problem/1857/A", rating: 800, topic: "Math & Bit Manipulation", pattern: "Parity", patterns: ["Math", "Parity", "CP-800"] },
  { slug: "cf-1853a-desorting", title: "[800] Desorting", url: "https://codeforces.com/problemset/problem/1853/A", rating: 800, topic: "Arrays", pattern: "Greedy", patterns: ["Greedy", "Math", "CP-800"] },
  { slug: "cf-1845a-forbidden-integer", title: "[800] Forbidden Integer", url: "https://codeforces.com/problemset/problem/1845/A", rating: 800, topic: "Math & Bit Manipulation", pattern: "Constructive", patterns: ["Constructive", "Math", "CP-800"] },
  { slug: "cf-1837a-grasshopper-on-a-line", title: "[800] Grasshopper on a Line", url: "https://codeforces.com/problemset/problem/1837/A", rating: 800, topic: "Math & Bit Manipulation", pattern: "Constructive", patterns: ["Constructive", "Math", "CP-800"] },
  { slug: "cf-1834a-unit-array", title: "[800] Unit Array", url: "https://codeforces.com/problemset/problem/1834/A", rating: 800, topic: "Arrays", pattern: "Greedy", patterns: ["Greedy", "Math", "CP-800"] },
  { slug: "cf-1831a-twin-permutations", title: "[800] Twin Permutations", url: "https://codeforces.com/problemset/problem/1831/A", rating: 800, topic: "Arrays", pattern: "Constructive", patterns: ["Constructive", "CP-800"] },
  { slug: "cf-1829b-blank-space", title: "[800] Blank Space", url: "https://codeforces.com/problemset/problem/1829/B", rating: 800, topic: "Arrays", pattern: "Array Basics", patterns: ["Implementation", "Array Basics", "CP-800"] },
  { slug: "cf-1814a-coins", title: "[800] Coins", url: "https://codeforces.com/problemset/problem/1814/A", rating: 800, topic: "Math & Bit Manipulation", pattern: "Number Theory", patterns: ["Math", "Parity", "CP-800"] },
  { slug: "cf-1806a-walking-master", title: "[800] Walking Master", url: "https://codeforces.com/problemset/problem/1806/A", rating: 800, topic: "Math & Bit Manipulation", pattern: "Math", patterns: ["Math", "Geometry", "CP-800"] },
  { slug: "cf-1805a-we-need-the-zero", title: "[800] We Need the Zero", url: "https://codeforces.com/problemset/problem/1805/A", rating: 800, topic: "Math & Bit Manipulation", pattern: "Bit Manipulation", patterns: ["Bit Manipulation", "CP-800"] },
  { slug: "cf-1791c-prepend-and-append", title: "[800] Prepend and Append", url: "https://codeforces.com/problemset/problem/1791/C", rating: 800, topic: "Strings", pattern: "Two Pointers", patterns: ["Two Pointers", "String Basics", "CP-800"] },
  { slug: "cf-1789a-serval-and-mochas-array", title: "[800] Serval and Mocha's Array", url: "https://codeforces.com/problemset/problem/1789/A", rating: 800, topic: "Math & Bit Manipulation", pattern: "Number Theory", patterns: ["Number Theory", "GCD", "CP-800"] },
  { slug: "cf-1788a-one-and-two", title: "[800] One and Two", url: "https://codeforces.com/problemset/problem/1788/A", rating: 800, topic: "Arrays", pattern: "Prefix Sum", patterns: ["Prefix Sum", "Counting", "CP-800"] },
  { slug: "cf-1783a-make-it-beautiful", title: "[800] Make it Beautiful", url: "https://codeforces.com/problemset/problem/1783/A", rating: 800, topic: "Arrays", pattern: "Constructive", patterns: ["Constructive", "Sorting", "CP-800"] },
  { slug: "cf-1777a-everybody-likes-good-arrays", title: "[800] Everybody Likes Good Arrays!", url: "https://codeforces.com/problemset/problem/1777/A", rating: 800, topic: "Arrays", pattern: "Parity", patterns: ["Greedy", "Parity", "CP-800"] },
  { slug: "cf-1766a-extremely-round", title: "[800] Extremely Round", url: "https://codeforces.com/problemset/problem/1766/A", rating: 800, topic: "Math & Bit Manipulation", pattern: "Math", patterns: ["Math", "Brute Force", "CP-800"] },
  { slug: "cf-1761a-two-permutations", title: "[800] Two Permutations", url: "https://codeforces.com/problemset/problem/1761/A", rating: 800, topic: "Arrays", pattern: "Constructive", patterns: ["Constructive", "Math", "CP-800"] },
  { slug: "cf-1758a-ssseeennn", title: "[800] Seeing Double", url: "https://codeforces.com/problemset/problem/1758/A", rating: 800, topic: "Strings", pattern: "Constructive", patterns: ["Constructive", "String Basics", "CP-800"] },

  // Rating 900 — Advanced Beginner
  { slug: "cf-1904a-forked", title: "[900] Forked!", url: "https://codeforces.com/problemset/problem/1904/A", rating: 900, topic: "Hashing", pattern: "Hash Table", patterns: ["Hash Table", "Implementation", "CP-900"], isStarter: true },
  { slug: "cf-1883b-chemistry", title: "[900] Chemistry", url: "https://codeforces.com/problemset/problem/1883/B", rating: 900, topic: "Strings", pattern: "Hash Table", patterns: ["Hash Table", "Parity", "CP-900"] },
  { slug: "cf-1878c-vasilije-in-cacak", title: "[900] Vasilije in Cacak", url: "https://codeforces.com/problemset/problem/1878/C", rating: 900, topic: "Math & Bit Manipulation", pattern: "Math", patterns: ["Math", "Greedy", "CP-900"] },
  { slug: "cf-1875a-jellyfish-and-undertale", title: "[900] Jellyfish and Undertale", url: "https://codeforces.com/problemset/problem/1875/A", rating: 900, topic: "Arrays", pattern: "Greedy", patterns: ["Greedy", "CP-900"] },
  { slug: "cf-1869a-make-it-zero", title: "[900] Make It Zero", url: "https://codeforces.com/problemset/problem/1869/A", rating: 900, topic: "Math & Bit Manipulation", pattern: "Bit Manipulation", patterns: ["Bit Manipulation", "Constructive", "CP-900"] },
  { slug: "cf-1855b-longest-divisors-interval", title: "[900] Longest Divisors Interval", url: "https://codeforces.com/problemset/problem/1855/B", rating: 900, topic: "Math & Bit Manipulation", pattern: "Number Theory", patterns: ["Number Theory", "Greedy", "CP-900"] },
  { slug: "cf-1850d-balanced-round", title: "[900] Balanced Round", url: "https://codeforces.com/problemset/problem/1850/D", rating: 900, topic: "Arrays", pattern: "Sorting", patterns: ["Sorting", "Greedy", "CP-900"] },
  { slug: "cf-1837b-comparison-string", title: "[900] Comparison String", url: "https://codeforces.com/problemset/problem/1837/B", rating: 900, topic: "Strings", pattern: "Greedy", patterns: ["Greedy", "String Basics", "CP-900"] },
  { slug: "cf-1828b-permutation-swap", title: "[900] Permutation Swap", url: "https://codeforces.com/problemset/problem/1828/B", rating: 900, topic: "Math & Bit Manipulation", pattern: "Number Theory", patterns: ["Number Theory", "GCD", "CP-900"] },
  { slug: "cf-1807d-odd-queries", title: "[900] Odd Queries", url: "https://codeforces.com/problemset/problem/1807/D", rating: 900, topic: "Arrays", pattern: "Prefix Sum", patterns: ["Prefix Sum", "Parity", "CP-900"] },
  { slug: "cf-1794b-not-dividing", title: "[900] Not Dividing", url: "https://codeforces.com/problemset/problem/1794/B", rating: 900, topic: "Arrays", pattern: "Greedy", patterns: ["Constructive", "Number Theory", "CP-900"] },
  { slug: "cf-1726a-mainak-and-array", title: "[900] Mainak and Array", url: "https://codeforces.com/problemset/problem/1726/A", rating: 900, topic: "Arrays", pattern: "Greedy", patterns: ["Greedy", "CP-900"] },
  { slug: "cf-1696b-nit-destroys-the-universe", title: "[900] NIT Destroys the Universe", url: "https://codeforces.com/problemset/problem/1696/B", rating: 900, topic: "Arrays", pattern: "Greedy", patterns: ["Greedy", "CP-900"] },
  { slug: "cf-1679a-avtobus", title: "[900] AvtoBus", url: "https://codeforces.com/problemset/problem/1679/A", rating: 900, topic: "Math & Bit Manipulation", pattern: "Math", patterns: ["Math", "CP-900"] },
  { slug: "cf-1675b-make-it-increasing", title: "[900] Make It Increasing", url: "https://codeforces.com/problemset/problem/1675/B", rating: 900, topic: "Arrays", pattern: "Greedy", patterns: ["Greedy", "CP-900"] },

  // Rating 1000 — Pupil / Intermediate
  { slug: "cf-1913b-swap-and-delete", title: "[1000] Swap and Delete", url: "https://codeforces.com/problemset/problem/1913/B", rating: 1000, topic: "Strings", pattern: "Greedy", patterns: ["Greedy", "String Basics", "CP-1000"] },
  { slug: "cf-1883c-raspberries", title: "[1000] Raspberries", url: "https://codeforces.com/problemset/problem/1883/C", rating: 1000, topic: "Math & Bit Manipulation", pattern: "Number Theory", patterns: ["Number Theory", "DP", "CP-1000"] },
  { slug: "cf-1876a-helmets-in-night-light", title: "[1000] Helmets in Night Light", url: "https://codeforces.com/problemset/problem/1876/A", rating: 1000, topic: "Greedy", pattern: "Sorting", patterns: ["Greedy", "Sorting", "CP-1000"] },
  { slug: "cf-1859b-olya-and-game-with-arrays", title: "[1000] Olya and Game with Arrays", url: "https://codeforces.com/problemset/problem/1859/B", rating: 1000, topic: "Arrays", pattern: "Greedy", patterns: ["Greedy", "Sorting", "CP-1000"] },
  { slug: "cf-1849b-monsters", title: "[1000] Monsters", url: "https://codeforces.com/problemset/problem/1849/B", rating: 1000, topic: "Greedy", pattern: "Sorting", patterns: ["Greedy", "Math", "CP-1000"] },
  { slug: "cf-1840c-ski-resort", title: "[1000] Ski Resort", url: "https://codeforces.com/problemset/problem/1840/C", rating: 1000, topic: "Arrays", pattern: "Two Pointers", patterns: ["Two Pointers", "Combinatorics", "CP-1000"] },
  { slug: "cf-1831b-array-merging", title: "[1000] Array Merging", url: "https://codeforces.com/problemset/problem/1831/B", rating: 1000, topic: "Hashing", pattern: "Hash Table", patterns: ["Hash Table", "Greedy", "CP-1000"] },
  { slug: "cf-1791d-distinct-split", title: "[1000] Distinct Split", url: "https://codeforces.com/problemset/problem/1791/D", rating: 1000, topic: "Strings", pattern: "Prefix Sum", patterns: ["Prefix Sum", "Hash Table", "CP-1000"] },
  { slug: "cf-1765m-minimum-lcm", title: "[1000] Minimum LCM", url: "https://codeforces.com/problemset/problem/1765/M", rating: 1000, topic: "Math & Bit Manipulation", pattern: "Number Theory", patterns: ["Number Theory", "LCM", "CP-1000"] },
  { slug: "cf-1744c-traffic-light", title: "[1000] Traffic Light", url: "https://codeforces.com/problemset/problem/1744/C", rating: 1000, topic: "Strings", pattern: "Two Pointers", patterns: ["Two Pointers", "Binary Search", "CP-1000"] },

  // Rating 1100–1200 — Intermediate / Advanced
  { slug: "cf-1917b-erase-first-or-second-letter", title: "[1100] Erase First or Second Letter", url: "https://codeforces.com/problemset/problem/1917/B", rating: 1100, topic: "Strings", pattern: "Hash Table", patterns: ["Hash Table", "Combinatorics", "CP-1100"] },
  { slug: "cf-1899c-yarik-and-array", title: "[1100] Yarik and Array", url: "https://codeforces.com/problemset/problem/1899/C", rating: 1100, topic: "Arrays", pattern: "Kadane / Greedy", patterns: ["DP", "Kadane / Greedy", "CP-1100"] },
  { slug: "cf-1891b-deja-vu", title: "[1100] Deja Vu", url: "https://codeforces.com/problemset/problem/1891/B", rating: 1100, topic: "Math & Bit Manipulation", pattern: "Bit Manipulation", patterns: ["Bit Manipulation", "Greedy", "CP-1100"] },
  { slug: "cf-1873e-building-an-aquarium", title: "[1100] Building an Aquarium", url: "https://codeforces.com/problemset/problem/1873/E", rating: 1100, topic: "Binary Search", pattern: "Binary Search", patterns: ["Binary Search", "CP-1100"] },
  { slug: "cf-1850e-cardboard-for-pictures", title: "[1100] Cardboard for Pictures", url: "https://codeforces.com/problemset/problem/1850/E", rating: 1100, topic: "Binary Search", pattern: "Binary Search", patterns: ["Binary Search", "Math", "CP-1100"] },
  { slug: "cf-1909b-make-almost-equal-with-mod", title: "[1200] Make Almost Equal With Mod", url: "https://codeforces.com/problemset/problem/1909/B", rating: 1200, topic: "Math & Bit Manipulation", pattern: "Bit Manipulation", patterns: ["Bit Manipulation", "Number Theory", "CP-1200"] },
  { slug: "cf-1872d-plus-minus-permutation", title: "[1200] Plus Minus Permutation", url: "https://codeforces.com/problemset/problem/1872/D", rating: 1200, topic: "Math & Bit Manipulation", pattern: "Number Theory", patterns: ["Number Theory", "GCD", "CP-1200"] },
  { slug: "cf-1857c-assembly-via-minimums", title: "[1200] Assembly via Minimums", url: "https://codeforces.com/problemset/problem/1857/C", rating: 1200, topic: "Arrays", pattern: "Sorting", patterns: ["Sorting", "Greedy", "CP-1200"] },
  { slug: "cf-1848b-vika-and-the-bridge", title: "[1200] Vika and the Bridge", url: "https://codeforces.com/problemset/problem/1848/B", rating: 1200, topic: "Arrays", pattern: "Greedy", patterns: ["Greedy", "Binary Search", "CP-1200"] },
  { slug: "cf-1832c-contrast-value", title: "[1200] Contrast Value", url: "https://codeforces.com/problemset/problem/1832/C", rating: 1200, topic: "Arrays", pattern: "Greedy", patterns: ["Greedy", "Implementation", "CP-1200"] },

  // Rating 1300–1400 — Advanced / Professional
  { slug: "cf-1881d-divide-and-equalize", title: "[1300] Divide and Equalize", url: "https://codeforces.com/problemset/problem/1881/D", rating: 1300, topic: "Math & Bit Manipulation", pattern: "Prime Factorization", patterns: ["Number Theory", "Prime Factorization", "CP-1300"] },
  { slug: "cf-1857d-strong-vertices", title: "[1300] Strong Vertices", url: "https://codeforces.com/problemset/problem/1857/D", rating: 1300, topic: "Math & Bit Manipulation", pattern: "Math", patterns: ["Math", "Sorting", "CP-1300"] },
  { slug: "cf-1846e1-rudolf-and-snowflakes", title: "[1300] Rudolf and Snowflakes", url: "https://codeforces.com/problemset/problem/1846/E1", rating: 1300, topic: "Math & Bit Manipulation", pattern: "Brute Force", patterns: ["Math", "Binary Search", "CP-1300"] },
  { slug: "cf-1904c-array-game", title: "[1400] Array Game", url: "https://codeforces.com/problemset/problem/1904/C", rating: 1400, topic: "Binary Search", pattern: "Binary Search", patterns: ["Binary Search", "Two Pointers", "CP-1400"] },
  { slug: "cf-1883g1-dances", title: "[1400] Dances (Easy Version)", url: "https://codeforces.com/problemset/problem/1883/G1", rating: 1400, topic: "Arrays", pattern: "Two Pointers", patterns: ["Two Pointers", "Greedy", "CP-1400"] },
];

const GFG_CONCEPT_DEEP: Array<{
  slug: string;
  title: string;
  topic: string;
  pattern: string;
  difficulty: Difficulty;
  stage: Stage;
  url: string;
  isStarter?: boolean;
}> = [
  // Number Theory & Math
  { slug: "gfg-cp-sieve-of-eratosthenes", title: "Sieve of Eratosthenes (All Primes ≤ N)", topic: "Math & Bit Manipulation", pattern: "Number Theory", difficulty: "EASY", stage: "BEGINNER", url: "https://www.geeksforgeeks.org/sieve-of-eratosthenes/", isStarter: true },
  { slug: "gfg-cp-binary-exponentiation", title: "Binary Exponentiation (a^b mod m)", topic: "Math & Bit Manipulation", pattern: "Number Theory", difficulty: "EASY", stage: "BEGINNER", url: "https://www.geeksforgeeks.org/modular-exponentiation-power-in-modular-arithmetic/", isStarter: true },
  { slug: "gfg-cp-euclidean-gcd-lcm", title: "Euclidean GCD, Extended GCD & LCM", topic: "Math & Bit Manipulation", pattern: "Number Theory", difficulty: "EASY", stage: "BEGINNER", url: "https://www.geeksforgeeks.org/euclidean-algorithms-basic-and-extended/" },
  { slug: "gfg-cp-modular-inverse", title: "Modular Multiplicative Inverse (Fermat's Little Theorem)", topic: "Math & Bit Manipulation", pattern: "Number Theory", difficulty: "MEDIUM", stage: "INTERMEDIATE", url: "https://www.geeksforgeeks.org/multiplicative-inverse-under-modulo-m/" },
  { slug: "gfg-cp-prime-factorization-spf", title: "Prime Factorization Using Smallest Prime Factor", topic: "Math & Bit Manipulation", pattern: "Prime Factorization", difficulty: "MEDIUM", stage: "INTERMEDIATE", url: "https://www.geeksforgeeks.org/prime-factorization-using-sieve-olog-n-multiple-queries/" },
  // Bit Manipulation
  { slug: "gfg-cp-bit-basics", title: "Set, Clear, Toggle & Check k-th Bit", topic: "Math & Bit Manipulation", pattern: "Bit Manipulation", difficulty: "EASY", stage: "BEGINNER", url: "https://www.geeksforgeeks.org/bits-manipulation-important-tactics/" },
  { slug: "gfg-cp-xor-tricks", title: "XOR Properties: Unique Elements & Swapping", topic: "Math & Bit Manipulation", pattern: "Bit Manipulation", difficulty: "EASY", stage: "BEGINNER", url: "https://www.geeksforgeeks.org/find-the-element-that-appears-once/" },
  { slug: "gfg-cp-subset-bitmask", title: "Generate All Subsets Using Bitmasking", topic: "Math & Bit Manipulation", pattern: "Bitmask DP", difficulty: "MEDIUM", stage: "INTERMEDIATE", url: "https://www.geeksforgeeks.org/power-set/" },
  // Range Queries
  { slug: "gfg-cp-difference-array", title: "Difference Array (O(1) Range Updates)", topic: "Arrays", pattern: "Prefix Sum", difficulty: "EASY", stage: "INTERMEDIATE", url: "https://www.geeksforgeeks.org/difference-array-range-update-query-o1/" },
  { slug: "gfg-cp-2d-prefix-sum", title: "2D Prefix Sum (Submatrix Sum Queries)", topic: "Arrays", pattern: "Prefix Sum", difficulty: "MEDIUM", stage: "INTERMEDIATE", url: "https://www.geeksforgeeks.org/prefix-sum-2d-array/" },
  { slug: "gfg-cp-sparse-table", title: "Sparse Table (O(1) Static Range Minimum Query)", topic: "Arrays", pattern: "Range Queries", difficulty: "HARD", stage: "ADVANCED", url: "https://www.geeksforgeeks.org/sparse-table/" },
  { slug: "gfg-cp-fenwick-tree", title: "Fenwick Tree / Binary Indexed Tree (BIT)", topic: "Arrays", pattern: "Range Queries", difficulty: "HARD", stage: "PROFESSIONAL", url: "https://www.geeksforgeeks.org/binary-indexed-tree-or-fenwick-tree-2/" },
  { slug: "gfg-cp-segment-tree", title: "Segment Tree with Lazy Propagation", topic: "Arrays", pattern: "Segment Tree", difficulty: "HARD", stage: "PROFESSIONAL", url: "https://www.geeksforgeeks.org/lazy-propagation-in-segment-tree/" },
  // String Algorithms
  { slug: "gfg-cp-kmp-algorithm", title: "KMP Pattern Searching (LPS Array)", topic: "Strings", pattern: "String Matching", difficulty: "HARD", stage: "ADVANCED", url: "https://www.geeksforgeeks.org/kmp-algorithm-for-pattern-searching/" },
  { slug: "gfg-cp-z-algorithm", title: "Z-Algorithm for Linear String Matching", topic: "Strings", pattern: "String Matching", difficulty: "HARD", stage: "ADVANCED", url: "https://www.geeksforgeeks.org/z-algorithm-linear-time-pattern-searching-algorithm/" },
  { slug: "gfg-cp-rabin-karp", title: "Rabin-Karp Rolling Hash Pattern Matching", topic: "Strings", pattern: "Rolling Hash", difficulty: "MEDIUM", stage: "ADVANCED", url: "https://www.geeksforgeeks.org/rabin-karp-algorithm-for-pattern-searching/" },
  // Graph Algorithms
  { slug: "gfg-cp-dijkstra", title: "Dijkstra's Shortest Path Algorithm (Min-Heap)", topic: "Graphs", pattern: "Shortest Path", difficulty: "MEDIUM", stage: "ADVANCED", url: "https://www.geeksforgeeks.org/dijkstras-shortest-path-algorithm-greedy-algo-7/" },
  { slug: "gfg-cp-bellman-ford", title: "Bellman-Ford (Negative Edge Cycles)", topic: "Graphs", pattern: "Shortest Path", difficulty: "MEDIUM", stage: "ADVANCED", url: "https://www.geeksforgeeks.org/bellman-ford-algorithm-dp-23/" },
  { slug: "gfg-cp-dsu-union-find", title: "Disjoint Set Union (Path Compression & Rank)", topic: "Graphs", pattern: "Union Find", difficulty: "MEDIUM", stage: "ADVANCED", url: "https://www.geeksforgeeks.org/union-by-rank-and-path-compression-in-union-find-algorithm/" },
  { slug: "gfg-cp-kruskal-mst", title: "Kruskal's Minimum Spanning Tree (MST)", topic: "Graphs", pattern: "MST", difficulty: "HARD", stage: "PROFESSIONAL", url: "https://www.geeksforgeeks.org/kruskals-minimum-spanning-tree-algorithm-greedy-algo-2/" },
  // Advanced DP
  { slug: "gfg-cp-01-knapsack", title: "0/1 Knapsack (Memoization → Tabulation → 1D Space)", topic: "Dynamic Programming", pattern: "Subsequences DP", difficulty: "MEDIUM", stage: "INTERMEDIATE", url: "https://www.geeksforgeeks.org/0-1-knapsack-problem-dp-10/" },
  { slug: "gfg-cp-unbounded-knapsack", title: "Unbounded Knapsack & Rod Cutting", topic: "Dynamic Programming", pattern: "Subsequences DP", difficulty: "MEDIUM", stage: "ADVANCED", url: "https://www.geeksforgeeks.org/unbounded-knapsack-repetition-items-allowed/" },
  { slug: "gfg-cp-digit-dp", title: "Digit DP Template (Count Numbers With Property)", topic: "Dynamic Programming", pattern: "Bitmask DP", difficulty: "HARD", stage: "PROFESSIONAL", url: "https://www.geeksforgeeks.org/digit-dp-introduction/" },
  { slug: "gfg-cp-tree-dp", title: "Tree DP: Diameter, Subtree Sums & Rerooting", topic: "Dynamic Programming", pattern: "Tree DP", difficulty: "HARD", stage: "PROFESSIONAL", url: "https://www.geeksforgeeks.org/dynamic-programming-trees-set-1/" },
];

function ratingToDiff(r: number): Difficulty {
  if (r <= 900) return "EASY";
  if (r <= 1200) return "MEDIUM";
  return "HARD";
}

function ratingToStage(r: number): Stage {
  if (r <= 900) return "BEGINNER";
  if (r <= 1100) return "INTERMEDIATE";
  if (r <= 1300) return "ADVANCED";
  return "PROFESSIONAL";
}

async function run() {
  const root = process.cwd();
  const catalogPath = path.join(root, "new-ml", "data", "dsa-catalog.json");
  const notesPath = path.join(root, "new-ml", "data", "dsa-notes.json");

  const existing = JSON.parse(fs.readFileSync(catalogPath, "utf8")) as NormalizedQuestion[];
  const existingNotes = JSON.parse(fs.readFileSync(notesPath, "utf8")) as NormalizedNote[];
  const bySlug = new Map(existing.map((q) => [q.slug, q]));

  const added: NormalizedQuestion[] = [];

  CP31_PROBLEMS.forEach((p, idx) => {
    const q: NormalizedQuestion = {
      slug: p.slug,
      title: p.title,
      url: p.url,
      track: "DSA",
      supportedLanguages: ["CPP", "PYTHON", "JAVASCRIPT"],
      difficulty: ratingToDiff(p.rating),
      learningStage: ratingToStage(p.rating),
      orderRank: idx + 1,
      topic: p.topic,
      pattern: p.pattern,
      patterns: p.patterns,
      companyFrequency: 0,
      isStarter: Boolean(p.isStarter),
      sheetTags: ["CP_31"],
      sheetOrder: { CP_31: idx + 1 },
      companyTags: ["codeforces"],
      errorFocusTags: ["LOGIC_EDGE_CASE", "TLE_COMPLEXITY", "WRONG_APPROACH"],
      conceptNoteSlug: "note-competitive-programming",
      noteLinksByLanguage: {
        python: "note-competitive-programming-python",
        cpp: "note-competitive-programming-cpp",
        js: "note-competitive-programming-js",
      },
      referenceSolutions: {},
      source: "DSA_SHEET",
    };
    bySlug.set(q.slug, q);
    added.push(q);
  });

  GFG_CONCEPT_DEEP.forEach((g, idx) => {
    const q: NormalizedQuestion = {
      slug: g.slug,
      title: g.title,
      url: g.url,
      track: "DSA",
      supportedLanguages: ["CPP", "PYTHON", "JAVASCRIPT"],
      difficulty: g.difficulty,
      learningStage: g.stage,
      orderRank: idx + 1,
      topic: g.topic,
      pattern: g.pattern,
      patterns: [g.pattern, "GFG Concept"],
      companyFrequency: 0,
      isStarter: Boolean(g.isStarter),
      sheetTags: ["GFG_CONCEPT_DEEP"],
      sheetOrder: { GFG_CONCEPT_DEEP: idx + 1 },
      companyTags: ["geeksforgeeks"],
      errorFocusTags: ["WRONG_APPROACH", "TLE_COMPLEXITY", "LOGIC_EDGE_CASE"],
      conceptNoteSlug: "note-competitive-programming",
      noteLinksByLanguage: {
        python: "note-competitive-programming-python",
        cpp: "note-competitive-programming-cpp",
        js: "note-competitive-programming-js",
      },
      referenceSolutions: {},
      source: "DSA_SHEET",
    };
    bySlug.set(q.slug, q);
    added.push(q);
  });

  const cpNotes: NormalizedNote[] = [
    {
      slug: "note-competitive-programming",
      title: "Competitive Programming — Complete Guide",
      topic: "Competitive Programming",
      pattern: "Number Theory",
      language: "ALL",
      summary: "Master Fast I/O, constraint-to-complexity rules, Number Theory, Bit Manipulation, Range Queries, Graphs, and contest pacing.",
      markdown: "## Competitive Programming Guide\n\n- **N ≤ 10⁶:** Need O(n) or O(n log n)\n- **N ≤ 10⁴:** O(n²) usually passes\n- **N ≤ 20:** Backtracking / Bitmask DP\n- Always watch for 32-bit integer overflow (`long long` in C++).\n",
    },
    {
      slug: "note-competitive-programming-cpp",
      title: "Competitive Programming in C++ (Fast I/O & STL)",
      topic: "Competitive Programming",
      pattern: "Number Theory",
      language: "CPP",
      summary: "Use ios::sync_with_stdio(false); cin.tie(nullptr); and '\\n' instead of std::endl.",
      markdown: "## C++ CP Template Tips\n\n- Use `ios::sync_with_stdio(false); cin.tie(nullptr);`\n- Use `using ll = long long;`\n- Prefer `unordered_map` with custom hash on Codeforces to prevent hash collisions.\n",
    },
    {
      slug: "note-competitive-programming-python",
      title: "Competitive Programming in Python",
      topic: "Competitive Programming",
      pattern: "Number Theory",
      language: "PYTHON",
      summary: "Use sys.stdin.buffer.read() for fast input and sys.setrecursionlimit for deep DFS.",
      markdown: "## Python CP Tips\n\n- Read bulk input using `sys.stdin.read().split()`.\n- Output once using `'\\n'.join(out)`.\n- Avoid heavy nested loops; leverage `bisect`, `heapq`, and `collections`.\n",
    },
    {
      slug: "note-competitive-programming-js",
      title: "Competitive Programming in JavaScript",
      topic: "Competitive Programming",
      pattern: "Number Theory",
      language: "JAVASCRIPT",
      summary: "Use BigInt for >2^53 numbers and always provide a numeric comparator to Array.sort().",
      markdown: "## JavaScript CP Tips\n\n- Always use `arr.sort((a, b) => a - b)`.\n- Use `BigInt` when exact large integer arithmetic is required.\n",
    },
  ];

  const noteMap = new Map(existingNotes.map((n) => [n.slug, n]));
  for (const n of cpNotes) noteMap.set(n.slug, n);

  const mergedQuestions = Array.from(bySlug.values());
  const mergedNotes = Array.from(noteMap.values());
  fs.writeFileSync(catalogPath, JSON.stringify(mergedQuestions, null, 2), "utf8");
  fs.writeFileSync(notesPath, JSON.stringify(mergedNotes, null, 2), "utf8");

  console.log(`Added/updated ${CP31_PROBLEMS.length} CP-31 problems + ${GFG_CONCEPT_DEEP.length} GFG Concept Deep problems.`);
  console.log(`Total catalog: ${mergedQuestions.length} unique questions & ${mergedNotes.length} notes.`);

  if (process.env.MONGODB_URI && !process.argv.includes("--json-only")) {
    if (process.env.MONGODB_URI.startsWith("mongodb+srv://")) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
    await mongoose.connect(process.env.MONGODB_URI);
    try {
      await DsaQuestion.bulkWrite(
        added.map((q) => ({ updateOne: { filter: { slug: q.slug }, update: { $set: q }, upsert: true } })),
        { ordered: false }
      );
      await DsaNote.bulkWrite(
        cpNotes.map((n) => ({ updateOne: { filter: { slug: n.slug }, update: { $set: n }, upsert: true } })),
        { ordered: false }
      );
      console.log(`Synced ${added.length} CP-31 & GFG problems + ${cpNotes.length} CP notes to MongoDB Atlas.`);
    } finally {
      await mongoose.disconnect();
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
