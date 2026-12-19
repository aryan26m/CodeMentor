import type { Difficulty } from "../models/Course";

export interface SeedExercise {
  title: string;
  description: string;
  difficulty: Difficulty;
  conceptTags: string[];
  starterCode: Record<string, string>;
  referenceSolution: Record<string, string>;
  testCases: {
    input: string;
    expectedOutput: string;
    isHidden: boolean;
    weight: number;
  }[];
}

export interface SeedLesson {
  title: string;
  markdownContent: string;
}

export interface SeedTopic {
  title: string;
  description: string;
  lessons: SeedLesson[];
  exercises: SeedExercise[];
}

export interface SeedCourse {
  title: string;
  slug: string;
  description: string;
  difficulty: Difficulty;
  tags: string[];
  topics: SeedTopic[];
}

function pyEx(
  title: string,
  description: string,
  difficulty: Difficulty,
  conceptTags: string[],
  starterPy: string,
  refPy: string,
  tests: [string, string, boolean?][]
): SeedExercise {
  return {
    title,
    description,
    difficulty,
    conceptTags,
    starterCode: { python: starterPy },
    referenceSolution: { python: refPy },
    testCases: tests.map(([input, expectedOutput, isHidden = false]) => ({
      input,
      expectedOutput,
      isHidden,
      weight: 1,
    })),
  };
}

function jsEx(
  title: string,
  description: string,
  difficulty: Difficulty,
  conceptTags: string[],
  starterJs: string,
  refJs: string,
  tests: [string, string, boolean?][]
): SeedExercise {
  return {
    title,
    description,
    difficulty,
    conceptTags,
    starterCode: { javascript: starterJs },
    referenceSolution: { javascript: refJs },
    testCases: tests.map(([input, expectedOutput, isHidden = false]) => ({
      input,
      expectedOutput,
      isHidden,
      weight: 1,
    })),
  };
}

export const SEED_COURSES: SeedCourse[] = [
  {
    title: "Python Fundamentals",
    slug: "python-fundamentals",
    description:
      "Master Python from first principles: variables, conditionals, loops, functions, strings, and lists through 14 hands-on coding exercises.",
    difficulty: "BEGINNER",
    tags: ["python", "fundamentals", "beginner"],
    topics: [
      {
        title: "Variables & Input/Output",
        description: "Reading stdin, basic arithmetic, and formatted output.",
        lessons: [
          {
            title: "Variables, Types, and Standard I/O",
            markdownContent: `# Variables & Standard I/O\n\nIn Python, \`input()\` reads a line of text from standard input and \`print()\` writes to standard output.\n\n\`\`\`python\nname = input().strip()\nage = int(input())\nprint(f"Hello {name}, next year you will be {age + 1}")\n\`\`\`\n\nRemember to convert numeric inputs using \`int()\` or \`float()\` before arithmetic.`,
          },
        ],
        exercises: [
          pyEx(
            "Sum of Two Integers",
            "Read two space-separated integers `a` and `b` from stdin and print their sum.",
            "BEGINNER",
            ["io", "arithmetic"],
            "a, b = map(int, input().split())\n# Print the sum\n",
            "a, b = map(int, input().split())\nprint(a + b)",
            [
              ["3 5", "8"],
              ["-2 10", "8"],
              ["0 0", "0", true],
            ]
          ),
          pyEx(
            "Rectangle Area & Perimeter",
            "Given length `l` and width `w` on one line, print `area perimeter` separated by a space.",
            "BEGINNER",
            ["io", "arithmetic"],
            "l, w = map(int, input().split())\n",
            "l, w = map(int, input().split())\nprint(l * w, 2 * (l + w))",
            [
              ["4 5", "20 18"],
              ["10 2", "20 24"],
              ["1 1", "1 4", true],
            ]
          ),
          pyEx(
            "Celsius to Fahrenheit",
            "Read a Celsius temperature `c` (integer or float) and print the Fahrenheit value rounded to 1 decimal place.",
            "BEGINNER",
            ["float", "arithmetic"],
            "c = float(input())\n",
            "c = float(input())\nprint(round(c * 9 / 5 + 32, 1))",
            [
              ["0", "32.0"],
              ["100", "212.0"],
              ["37", "98.6", true],
            ]
          ),
        ],
      },
      {
        title: "Conditionals & Logic",
        description: "Branching with if/elif/else and boolean operators.",
        lessons: [
          {
            title: "Making Decisions with if/elif/else",
            markdownContent: `# Conditionals in Python\n\nUse \`if\`, \`elif\`, and \`else\` to branch based on boolean conditions:\n\n\`\`\`python\nscore = int(input())\nif score >= 90:\n    print("A")\nelif score >= 75:\n    print("B")\nelse:\n    print("C")\n\`\`\``,
          },
        ],
        exercises: [
          pyEx(
            "Even or Odd",
            "Read an integer `n`. Print `EVEN` if divisible by 2, otherwise `ODD`.",
            "BEGINNER",
            ["conditionals", "modulo"],
            "n = int(input())\n",
            "n = int(input())\nprint('EVEN' if n % 2 == 0 else 'ODD')",
            [
              ["4", "EVEN"],
              ["7", "ODD"],
              ["0", "EVEN", true],
            ]
          ),
          pyEx(
            "Leap Year Check",
            "Read a year `y`. Print `YES` if it is a leap year, otherwise `NO`.",
            "BEGINNER",
            ["conditionals", "boolean-logic"],
            "y = int(input())\n",
            "y = int(input())\nprint('YES' if (y % 400 == 0 or (y % 4 == 0 and y % 100 != 0)) else 'NO')",
            [
              ["2024", "YES"],
              ["1900", "NO"],
              ["2000", "YES", true],
            ]
          ),
          pyEx(
            "Max of Three Numbers",
            "Read three space-separated integers and print the largest one.",
            "BEGINNER",
            ["conditionals", "comparison"],
            "a, b, c = map(int, input().split())\n",
            "a, b, c = map(int, input().split())\nprint(max(a, b, c))",
            [
              ["3 9 5", "9"],
              ["-5 -1 -10", "-1"],
              ["7 7 2", "7", true],
            ]
          ),
        ],
      },
      {
        title: "Loops & Iteration",
        description: "For loops, while loops, and accumulators.",
        lessons: [
          {
            title: "For & While Loops",
            markdownContent: `# Loops in Python\n\n\`range(1, n + 1)\` generates integers from \`1\` to \`n\` inclusive.\n\n\`\`\`python\ntotal = 0\nfor i in range(1, 6):\n    total += i\nprint(total)  # 15\n\`\`\``,
          },
        ],
        exercises: [
          pyEx(
            "Sum of First N Natural Numbers",
            "Given `n`, print the sum `1 + 2 + ... + n`.",
            "BEGINNER",
            ["loops", "accumulator"],
            "n = int(input())\n",
            "n = int(input())\nprint(n * (n + 1) // 2)",
            [
              ["5", "15"],
              ["1", "1"],
              ["100", "5050", true],
            ]
          ),
          pyEx(
            "Factorial of N",
            "Given non-negative integer `n`, print `n!`.",
            "BEGINNER",
            ["loops", "factorial"],
            "n = int(input())\n",
            "n = int(input())\nans = 1\nfor i in range(2, n + 1):\n    ans *= i\nprint(ans)",
            [
              ["5", "120"],
              ["0", "1"],
              ["7", "5040", true],
            ]
          ),
          pyEx(
            "Count Digits",
            "Given a non-negative integer `n`, print how many digits it has.",
            "BEGINNER",
            ["while-loop", "digits"],
            "n = int(input())\n",
            "n = int(input())\nprint(len(str(n)))",
            [
              ["12345", "5"],
              ["0", "1"],
              ["999999", "6", true],
            ]
          ),
        ],
      },
      {
        title: "Functions & Recursion",
        description: "Writing reusable functions and base cases.",
        lessons: [
          {
            title: "Defining Functions & Return Values",
            markdownContent: `# Functions\n\nFunctions encapsulate logic using \`def\` and \`return\`.\n\n\`\`\`python\ndef is_prime(n: int) -> bool:\n    if n < 2:\n        return False\n    for d in range(2, int(n ** 0.5) + 1):\n        if n % d == 0:\n            return False\n    return True\n\`\`\``,
          },
        ],
        exercises: [
          pyEx(
            "Prime Check",
            "Given integer `n`, print `PRIME` if `n` is prime, otherwise `NOT PRIME`.",
            "BEGINNER",
            ["functions", "math"],
            "def is_prime(n):\n    pass\n\nn = int(input())\nprint('PRIME' if is_prime(n) else 'NOT PRIME')\n",
            "def is_prime(n):\n    if n < 2: return False\n    for d in range(2, int(n**0.5) + 1):\n        if n % d == 0: return False\n    return True\nn = int(input())\nprint('PRIME' if is_prime(n) else 'NOT PRIME')",
            [
              ["7", "PRIME"],
              ["1", "NOT PRIME"],
              ["97", "PRIME", true],
            ]
          ),
          pyEx(
            "Nth Fibonacci Number",
            "Given `n` (0-indexed, `F(0)=0, F(1)=1`), print `F(n)`.",
            "BEGINNER",
            ["functions", "fibonacci"],
            "n = int(input())\n",
            "n = int(input())\na, b = 0, 1\nfor _ in range(n):\n    a, b = b, a + b\nprint(a)",
            [
              ["0", "0"],
              ["6", "8"],
              ["10", "55", true],
            ]
          ),
        ],
      },
      {
        title: "Strings & Lists",
        description: "Slicing, list comprehensions, and frequency counting.",
        lessons: [
          {
            title: "Working with Strings and Lists",
            markdownContent: `# Strings & Lists\n\nStrings and lists support indexing, slicing (\`s[::-1]\`), and built-in methods like \`split()\` and \`join()\`.\n\n\`\`\`python\nwords = input().split()\nprint(len(words))\n\`\`\``,
          },
        ],
        exercises: [
          pyEx(
            "Palindrome String",
            "Read a lowercase string `s` and print `YES` if it reads the same forwards and backwards, else `NO`.",
            "BEGINNER",
            ["strings", "slicing"],
            "s = input().strip()\n",
            "s = input().strip()\nprint('YES' if s == s[::-1] else 'NO')",
            [
              ["racecar", "YES"],
              ["hello", "NO"],
              ["a", "YES", true],
            ]
          ),
          pyEx(
            "Count Vowels",
            "Read a string `s` and print the number of vowels (`a, e, i, o, u`, case-insensitive).",
            "BEGINNER",
            ["strings", "loops"],
            "s = input().strip()\n",
            "s = input().strip().lower()\nprint(sum(1 for c in s if c in 'aeiou'))",
            [
              ["CodeMentor", "4"],
              ["xyz", "0"],
              ["AEIOU", "5", true],
            ]
          ),
          pyEx(
            "Second Largest in List",
            "Read space-separated integers (at least 2 distinct values) and print the second largest distinct integer.",
            "BEGINNER",
            ["lists", "sorting"],
            "nums = list(map(int, input().split()))\n",
            "nums = sorted(set(map(int, input().split())))\nprint(nums[-2])",
            [
              ["10 5 8 10", "8"],
              ["1 2 3", "2"],
              ["-5 -1 -3", "-3", true],
            ]
          ),
        ],
      },
    ],
  },
  {
    title: "Data Structures",
    slug: "data-structures",
    description:
      "Build problem-solving fluency with arrays, hash maps, stacks, queues, linked lists, trees, and sorting algorithms.",
    difficulty: "INTERMEDIATE",
    tags: ["dsa", "python", "algorithms", "intermediate"],
    topics: [
      {
        title: "Arrays & Two Pointers",
        description: "In-place array manipulation and two-pointer scans.",
        lessons: [
          {
            title: "Two-Pointer Technique",
            markdownContent: `# Two-Pointer Technique\n\nUsing left and right pointers reduces many \`O(n^2)\` pair problems to \`O(n)\`.\n\n\`\`\`python\nl, r = 0, len(arr) - 1\nwhile l < r:\n    # inspect arr[l] and arr[r]\n    l += 1\n    r -= 1\n\`\`\``,
          },
        ],
        exercises: [
          pyEx(
            "Two Sum (Sorted Array)",
            "Line 1: space-separated sorted integers. Line 2: target integer. Print 0-based indices `i j` that sum to target.",
            "INTERMEDIATE",
            ["arrays", "two-pointers"],
            "nums = list(map(int, input().split()))\ntarget = int(input())\n",
            "nums = list(map(int, input().split()))\ntarget = int(input())\nl, r = 0, len(nums) - 1\nwhile l < r:\n    s = nums[l] + nums[r]\n    if s == target:\n        print(l, r)\n        break\n    elif s < target: l += 1\n    else: r -= 1",
            [
              ["2 7 11 15\n9", "0 1"],
              ["1 3 4 6\n7", "1 2"],
              ["-3 0 3 5\n2", "0 3", true],
            ]
          ),
          pyEx(
            "Move Zeroes to End",
            "Read space-separated integers and print them with all `0`s moved to the end, preserving relative order of non-zero elements.",
            "INTERMEDIATE",
            ["arrays", "two-pointers"],
            "nums = list(map(int, input().split()))\n",
            "nums = list(map(int, input().split()))\nres = [x for x in nums if x != 0] + [0] * nums.count(0)\nprint(*res)",
            [
              ["0 1 0 3 12", "1 3 12 0 0"],
              ["0 0 1", "1 0 0"],
              ["4 2 9", "4 2 9", true],
            ]
          ),
          pyEx(
            "Maximum Subarray Sum",
            "Read space-separated integers and print the maximum contiguous subarray sum (Kadane's algorithm).",
            "INTERMEDIATE",
            ["arrays", "kadane"],
            "nums = list(map(int, input().split()))\n",
            "nums = list(map(int, input().split()))\nbest = cur = nums[0]\nfor x in nums[1:]:\n    cur = max(x, cur + x)\n    best = max(best, cur)\nprint(best)",
            [
              ["-2 1 -3 4 -1 2 1 -5 4", "6"],
              ["1", "1"],
              ["-5 -2 -9", "-2", true],
            ]
          ),
        ],
      },
      {
        title: "Hash Maps & Sets",
        description: "O(1) lookups, frequency counting, and deduplication.",
        lessons: [
          {
            title: "Dictionaries & Sets for Fast Lookups",
            markdownContent: `# Hash Maps & Sets\n\nPython \`dict\` and \`set\` give average \`O(1)\` membership tests and frequency counting.`,
          },
        ],
        exercises: [
          pyEx(
            "Valid Anagram",
            "Read two strings on separate lines. Print `YES` if they are anagrams, else `NO`.",
            "INTERMEDIATE",
            ["hashmap", "strings"],
            "a = input().strip()\nb = input().strip()\n",
            "from collections import Counter\na = input().strip()\nb = input().strip()\nprint('YES' if Counter(a) == Counter(b) else 'NO')",
            [
              ["anagram\nnagaram", "YES"],
              ["rat\ncar", "NO"],
              ["listen\nsilent", "YES", true],
            ]
          ),
          pyEx(
            "First Unique Character Index",
            "Read a string `s` and print the 0-based index of the first non-repeating character, or `-1` if none exists.",
            "INTERMEDIATE",
            ["hashmap", "strings"],
            "s = input().strip()\n",
            "from collections import Counter\ns = input().strip()\nc = Counter(s)\nans = next((i for i, ch in enumerate(s) if c[ch] == 1), -1)\nprint(ans)",
            [
              ["leetcode", "0"],
              ["loveleetcode", "2"],
              ["aabb", "-1", true],
            ]
          ),
          pyEx(
            "Contains Duplicate",
            "Read space-separated integers and print `YES` if any value appears at least twice, else `NO`.",
            "INTERMEDIATE",
            ["set", "arrays"],
            "nums = list(map(int, input().split()))\n",
            "nums = list(map(int, input().split()))\nprint('YES' if len(nums) != len(set(nums)) else 'NO')",
            [
              ["1 2 3 1", "YES"],
              ["1 2 3 4", "NO"],
              ["9 9", "YES", true],
            ]
          ),
        ],
      },
      {
        title: "Stacks & Queues",
        description: "LIFO and FIFO structures for parsing and scheduling.",
        lessons: [
          {
            title: "Stacks with Python Lists & Deque",
            markdownContent: `# Stacks & Queues\n\nUse \`list.append()\` / \`list.pop()\` for \`O(1)\` stacks and \`collections.deque\` for \`O(1)\` queues.`,
          },
        ],
        exercises: [
          pyEx(
            "Valid Parentheses",
            "Given a string of `()[]{}`, print `VALID` if brackets are balanced, else `INVALID`.",
            "INTERMEDIATE",
            ["stack", "strings"],
            "s = input().strip()\n",
            "s = input().strip()\npairs = {')':'(', ']':'[', '}':'{'}\nst = []\nok = True\nfor ch in s:\n    if ch in '([{': st.append(ch)\n    elif not st or st.pop() != pairs.get(ch): ok = False; break\nprint('VALID' if ok and not st else 'INVALID')",
            [
              ["()[]{}", "VALID"],
              ["([)]", "INVALID"],
              ["{[]}", "VALID", true],
            ]
          ),
          pyEx(
            "Evaluate Reverse Polish Notation",
            "Read space-separated tokens of an RPN expression (`+`, `-`, `*`, `/` truncating toward zero) and print the integer result.",
            "INTERMEDIATE",
            ["stack", "arithmetic"],
            "tokens = input().split()\n",
            "tokens = input().split()\nst = []\nfor t in tokens:\n    if t in '+-*/':\n        b, a = st.pop(), st.pop()\n        if t == '+': st.append(a + b)\n        elif t == '-': st.append(a - b)\n        elif t == '*': st.append(a * b)\n        else: st.append(int(a / b))\n    else:\n        st.append(int(t))\nprint(st[0])",
            [
              ["2 1 + 3 *", "9"],
              ["4 13 5 / +", "6"],
              ["10 6 9 3 + -11 * / * 17 + 5 +", "22", true],
            ]
          ),
        ],
      },
      {
        title: "Binary Search & Sorting",
        description: "Logarithmic search and divide-and-conquer sorting.",
        lessons: [
          {
            title: "Binary Search on Sorted Arrays",
            markdownContent: `# Binary Search\n\nBinary search halves the search interval every step, achieving \`O(log n)\` time.`,
          },
        ],
        exercises: [
          pyEx(
            "Binary Search",
            "Line 1: sorted space-separated integers. Line 2: target. Print 0-based index of target or `-1`.",
            "INTERMEDIATE",
            ["binary-search", "arrays"],
            "nums = list(map(int, input().split()))\ntarget = int(input())\n",
            "nums = list(map(int, input().split()))\ntarget = int(input())\nl, r, ans = 0, len(nums) - 1, -1\nwhile l <= r:\n    m = (l + r) // 2\n    if nums[m] == target: ans = m; break\n    elif nums[m] < target: l = m + 1\n    else: r = m - 1\nprint(ans)",
            [
              ["-1 0 3 5 9 12\n9", "4"],
              ["-1 0 3 5 9 12\n2", "-1"],
              ["5\n5", "0", true],
            ]
          ),
          pyEx(
            "Merge Two Sorted Lists",
            "Read two lines of sorted space-separated integers and print the merged sorted list.",
            "INTERMEDIATE",
            ["sorting", "two-pointers"],
            "a = list(map(int, input().split()))\nb = list(map(int, input().split()))\n",
            "a = list(map(int, input().split()))\nb = list(map(int, input().split()))\nprint(*sorted(a + b))",
            [
              ["1 2 4\n1 3 4", "1 1 2 3 4 4"],
              ["5 10\n1 2", "1 2 5 10"],
              ["0\n0", "0 0", true],
            ]
          ),
          pyEx(
            "Kth Largest Element",
            "Line 1: space-separated integers. Line 2: `k`. Print the `k`-th largest element.",
            "INTERMEDIATE",
            ["sorting", "heap"],
            "nums = list(map(int, input().split()))\nk = int(input())\n",
            "nums = sorted(map(int, input().split()), reverse=True)\nk = int(input())\nprint(nums[k - 1])",
            [
              ["3 2 1 5 6 4\n2", "5"],
              ["3 2 3 1 2 4 5 5 6\n4", "4"],
              ["1\n1", "1", true],
            ]
          ),
        ],
      },
      {
        title: "Graphs & Trees Intro",
        description: "Adjacency lists, BFS, and DFS traversals.",
        lessons: [
          {
            title: "BFS & Connected Components",
            markdownContent: `# Graph Traversal (BFS)\n\nBreadth-First Search uses a queue and a \`visited\` set to explore nodes level by level.`,
          },
        ],
        exercises: [
          pyEx(
            "Count Connected Components",
            "Line 1: `n m` (nodes `0..n-1`, `m` undirected edges). Next `m` lines: `u v`. Print number of connected components.",
            "INTERMEDIATE",
            ["graphs", "bfs"],
            "n, m = map(int, input().split())\n",
            "from collections import deque\nn, m = map(int, input().split())\nadj = [[] for _ in range(n)]\nfor _ in range(m):\n    u, v = map(int, input().split())\n    adj[u].append(v); adj[v].append(u)\nvis = [False] * n\ncnt = 0\nfor i in range(n):\n    if not vis[i]:\n        cnt += 1\n        q = deque([i]); vis[i] = True\n        while q:\n            cur = q.popleft()\n            for nxt in adj[cur]:\n                if not vis[nxt]: vis[nxt] = True; q.append(nxt)\nprint(cnt)",
            [
              ["5 3\n0 1\n1 2\n3 4", "2"],
              ["4 0", "4"],
              ["3 3\n0 1\n1 2\n0 2", "1", true],
            ]
          ),
          pyEx(
            "Climbing Stairs (DP)",
            "You can climb 1 or 2 steps at a time. Given `n`, print the number of distinct ways to reach step `n`.",
            "INTERMEDIATE",
            ["dp", "fibonacci"],
            "n = int(input())\n",
            "n = int(input())\na, b = 1, 1\nfor _ in range(n - 1):\n    a, b = b, a + b\nprint(b if n >= 1 else 1)",
            [
              ["2", "2"],
              ["3", "3"],
              ["5", "8", true],
            ]
          ),
        ],
      },
    ],
  },
  {
    title: "JavaScript Basics",
    slug: "javascript-basics",
    description:
      "Learn modern JavaScript (Node.js) fundamentals: variables, control flow, functions, arrays, and objects across 13 exercises.",
    difficulty: "BEGINNER",
    tags: ["javascript", "nodejs", "beginner"],
    topics: [
      {
        title: "Values, Variables & I/O",
        description: "Reading stdin in Node.js and basic expressions.",
        lessons: [
          {
            title: "Node.js Standard Input & Variables",
            markdownContent: `# Variables & Node.js I/O\n\nIn Node.js exercises, read all of stdin with \`fs.readFileSync(0, "utf8").trim()\` and output with \`console.log()\`.`,
          },
        ],
        exercises: [
          jsEx(
            "Double the Number",
            "Read an integer `n` and print `2 * n`.",
            "BEGINNER",
            ["io", "arithmetic"],
            'const fs = require("fs");\nconst n = Number(fs.readFileSync(0, "utf8").trim());\n',
            'const fs = require("fs");\nconst n = Number(fs.readFileSync(0, "utf8").trim());\nconsole.log(n * 2);',
            [
              ["7", "14"],
              ["-3", "-6"],
              ["0", "0", true],
            ]
          ),
          jsEx(
            "Greeting Formatter",
            "Read a name and print `Hello, <name>!`.",
            "BEGINNER",
            ["strings", "template-literals"],
            'const fs = require("fs");\nconst name = fs.readFileSync(0, "utf8").trim();\n',
            'const fs = require("fs");\nconst name = fs.readFileSync(0, "utf8").trim();\nconsole.log(`Hello, ${name}!`);',
            [
              ["Alice", "Hello, Alice!"],
              ["Bob", "Hello, Bob!"],
              ["Ada", "Hello, Ada!", true],
            ]
          ),
          jsEx(
            "Minutes to Seconds",
            "Read integer `minutes` and print the total seconds.",
            "BEGINNER",
            ["arithmetic"],
            'const fs = require("fs");\nconst m = Number(fs.readFileSync(0, "utf8").trim());\n',
            'const fs = require("fs");\nconst m = Number(fs.readFileSync(0, "utf8").trim());\nconsole.log(m * 60);',
            [
              ["5", "300"],
              ["0", "0"],
              ["12", "720", true],
            ]
          ),
        ],
      },
      {
        title: "Conditionals & Truthiness",
        description: "Strict equality (===) and ternary expressions.",
        lessons: [
          {
            title: "Strict Equality & Branching",
            markdownContent: `# Conditionals in JavaScript\n\nAlways prefer \`===\` over \`==\` to avoid unexpected type coercion.`,
          },
        ],
        exercises: [
          jsEx(
            "Sign of Number",
            "Read a number `n`. Print `POSITIVE`, `NEGATIVE`, or `ZERO`.",
            "BEGINNER",
            ["conditionals"],
            'const fs = require("fs");\nconst n = Number(fs.readFileSync(0, "utf8").trim());\n',
            'const fs = require("fs");\nconst n = Number(fs.readFileSync(0, "utf8").trim());\nconsole.log(n > 0 ? "POSITIVE" : n < 0 ? "NEGATIVE" : "ZERO");',
            [
              ["10", "POSITIVE"],
              ["-4", "NEGATIVE"],
              ["0", "ZERO", true],
            ]
          ),
          jsEx(
            "FizzBuzz Single Value",
            "Read `n`. Print `FizzBuzz` if divisible by 15, `Fizz` by 3, `Buzz` by 5, else `n`.",
            "BEGINNER",
            ["conditionals", "modulo"],
            'const fs = require("fs");\nconst n = Number(fs.readFileSync(0, "utf8").trim());\n',
            'const fs = require("fs");\nconst n = Number(fs.readFileSync(0, "utf8").trim());\nif (n % 15 === 0) console.log("FizzBuzz");\nelse if (n % 3 === 0) console.log("Fizz");\nelse if (n % 5 === 0) console.log("Buzz");\nelse console.log(n);',
            [
              ["15", "FizzBuzz"],
              ["9", "Fizz"],
              ["10", "Buzz", true],
            ]
          ),
          jsEx(
            "Grade Calculator",
            "Read score `0-100`. Print `PASS` if `>= 50`, else `FAIL`.",
            "BEGINNER",
            ["conditionals"],
            'const fs = require("fs");\nconst s = Number(fs.readFileSync(0, "utf8").trim());\n',
            'const fs = require("fs");\nconst s = Number(fs.readFileSync(0, "utf8").trim());\nconsole.log(s >= 50 ? "PASS" : "FAIL");',
            [
              ["75", "PASS"],
              ["49", "FAIL"],
              ["50", "PASS", true],
            ]
          ),
        ],
      },
      {
        title: "Arrays & Higher-Order Methods",
        description: "Using map, filter, and reduce.",
        lessons: [
          {
            title: "Array map, filter, and reduce",
            markdownContent: `# Array Methods\n\n\`arr.map()\`, \`arr.filter()\`, and \`arr.reduce()\` let you transform arrays declaratively without mutating them.`,
          },
        ],
        exercises: [
          jsEx(
            "Sum of Array",
            "Read space-separated numbers and print their sum.",
            "BEGINNER",
            ["arrays", "reduce"],
            'const fs = require("fs");\nconst nums = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n',
            'const fs = require("fs");\nconst nums = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\nconsole.log(nums.reduce((a, b) => a + b, 0));',
            [
              ["1 2 3 4", "10"],
              ["10 -2 5", "13"],
              ["0", "0", true],
            ]
          ),
          jsEx(
            "Filter Even Numbers",
            "Read space-separated integers and print only the even ones separated by a space (or `NONE` if none).",
            "BEGINNER",
            ["arrays", "filter"],
            'const fs = require("fs");\nconst nums = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n',
            'const fs = require("fs");\nconst nums = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\nconst evens = nums.filter((n) => n % 2 === 0);\nconsole.log(evens.length ? evens.join(" ") : "NONE");',
            [
              ["1 2 3 4 5 6", "2 4 6"],
              ["1 3 5", "NONE"],
              ["0 7 8", "0 8", true],
            ]
          ),
          jsEx(
            "Square Every Element",
            "Read space-separated integers and print each squared, space-separated.",
            "BEGINNER",
            ["arrays", "map"],
            'const fs = require("fs");\nconst nums = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n',
            'const fs = require("fs");\nconst nums = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\nconsole.log(nums.map((n) => n * n).join(" "));',
            [
              ["2 3 4", "4 9 16"],
              ["-2 0 5", "4 0 25"],
              ["1", "1", true],
            ]
          ),
        ],
      },
      {
        title: "Strings & Arrow Functions",
        description: "String manipulation and concise arrow functions.",
        lessons: [
          {
            title: "Strings & Arrow Functions",
            markdownContent: `# Arrow Functions\n\n\`const add = (a, b) => a + b;\` provides a concise syntax for small helper functions.`,
          },
        ],
        exercises: [
          jsEx(
            "Reverse Words",
            "Read a sentence and print the words in reverse order.",
            "BEGINNER",
            ["strings", "arrays"],
            'const fs = require("fs");\nconst line = fs.readFileSync(0, "utf8").trim();\n',
            'const fs = require("fs");\nconst line = fs.readFileSync(0, "utf8").trim();\nconsole.log(line.split(/\\s+/).reverse().join(" "));',
            [
              ["hello world js", "js world hello"],
              ["one", "one"],
              ["a b c", "c b a", true],
            ]
          ),
          jsEx(
            "Title Case Word",
            "Read a single word and print it with the first letter uppercase and the rest lowercase.",
            "BEGINNER",
            ["strings"],
            'const fs = require("fs");\nconst w = fs.readFileSync(0, "utf8").trim();\n',
            'const fs = require("fs");\nconst w = fs.readFileSync(0, "utf8").trim();\nconsole.log(w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : "");',
            [
              ["jAVASCRIPT", "Javascript"],
              ["node", "Node"],
              ["A", "A", true],
            ]
          ),
        ],
      },
      {
        title: "Objects & Frequency Maps",
        description: "Key-value objects and JSON parsing.",
        lessons: [
          {
            title: "Objects & Maps in JavaScript",
            markdownContent: `# Objects & Maps\n\nPlain objects \`{}\` and \`Map\` store key-value pairs for counting and grouping.`,
          },
        ],
        exercises: [
          jsEx(
            "Most Frequent Word",
            "Read space-separated words and print the most frequent word (tie-break: first appearing).",
            "BEGINNER",
            ["objects", "frequency"],
            'const fs = require("fs");\nconst words = fs.readFileSync(0, "utf8").trim().split(/\\s+/);\n',
            'const fs = require("fs");\nconst words = fs.readFileSync(0, "utf8").trim().split(/\\s+/);\nconst counts = {};\nlet best = words[0], max = 0;\nfor (const w of words) { counts[w] = (counts[w] || 0) + 1; if (counts[w] > max) { max = counts[w]; best = w; } }\nconsole.log(best);',
            [
              ["apple banana apple orange", "apple"],
              ["go rust go", "go"],
              ["js", "js", true],
            ]
          ),
          jsEx(
            "Sum Object Values",
            "Read a JSON object on one line (e.g. `{\"a\":2,\"b\":3}`) and print the sum of its numeric values.",
            "BEGINNER",
            ["objects", "json"],
            'const fs = require("fs");\nconst obj = JSON.parse(fs.readFileSync(0, "utf8").trim());\n',
            'const fs = require("fs");\nconst obj = JSON.parse(fs.readFileSync(0, "utf8").trim());\nconsole.log(Object.values(obj).reduce((a, b) => a + b, 0));',
            [
              ['{"a":2,"b":3}', "5"],
              ['{"x":10,"y":-4}', "6"],
              ["{}", "0", true],
            ]
          ),
        ],
      },
    ],
  },
];
