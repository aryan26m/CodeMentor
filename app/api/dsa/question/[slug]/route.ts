import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { loadLocalCatalog, type CatalogQuestion } from "@/lib/dsa-suggester";
import { DsaQuestion } from "@/models";
import { getLLMProvider } from "@/services/llm";

interface GeneratedProblemPack {
  description: string;
  constraints: string[];
  examples: Array<{ input: string; output: string; explanation?: string }>;
  testCases: Array<{ input: string; expectedOutput: string; isHidden: boolean }>;
  starterCode: { python: string; cpp: string; javascript: string };
}

const problemCache = new Map<string, GeneratedProblemPack>();

const CURATED_PROBLEMS: Record<string, GeneratedProblemPack> = {
  "pascals-triangle": {
    description:
      "Given an integer `numRows`, return the first `numRows` of **Pascal's triangle**.\n\nIn Pascal's triangle, each number is the sum of the two numbers directly above it.",
    constraints: [
      "1 <= numRows <= 30",
      "First and last element of every row is always 1",
      "Target Time Complexity: O(numRows^2)",
    ],
    examples: [
      {
        input: "numRows = 5",
        output: "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]",
        explanation: "Each inner element is the sum of the two numbers above it.",
      },
      {
        input: "numRows = 1",
        output: "[[1]]",
        explanation: "Only the first row is returned.",
      },
    ],
    testCases: [
      { input: "numRows = 5", expectedOutput: "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]", isHidden: false },
      { input: "numRows = 1", expectedOutput: "[[1]]", isHidden: false },
      { input: "numRows = 4", expectedOutput: "[[1],[1,1],[1,2,1],[1,3,3,1]]", isHidden: true },
    ],
    starterCode: {
      python: `def generate(numRows: int) -> list[list[int]]:\n    # Write your solution here\n    pass\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<vector<int>> generate(int numRows) {\n        // Write your solution here\n    }\n};\n`,
      javascript: `/**\n * @param {number} numRows\n * @return {number[][]}\n */\nfunction generate(numRows) {\n  // Write your solution here\n}\n`,
    },
  },
  "set-matrix-zeroes": {
    description:
      "Given an `m x n` integer matrix `matrix`, if an element is `0`, set its entire **row** and **column** to `0`'s. You must do it **in place**.",
    constraints: [
      "m == matrix.length, n == matrix[0].length",
      "1 <= m, n <= 200",
      "Try achieving O(1) extra space using the first row & column as markers",
    ],
    examples: [
      {
        input: "matrix = [[1,1,1],[1,0,1],[1,1,1]]",
        output: "[[1,0,1],[0,0,0],[1,0,1]]",
        explanation: "The zero at (1,1) zeroes out row 1 and column 1.",
      },
      {
        input: "matrix = [[0,1,2,0],[3,4,5,2],[1,3,1,5]]",
        output: "[[0,0,0,0],[0,4,5,0],[0,3,1,0]]",
      },
    ],
    testCases: [
      { input: "[[1,1,1],[1,0,1],[1,1,1]]", expectedOutput: "[[1,0,1],[0,0,0],[1,0,1]]", isHidden: false },
      { input: "[[0,1,2,0],[3,4,5,2],[1,3,1,5]]", expectedOutput: "[[0,0,0,0],[0,4,5,0],[0,3,1,0]]", isHidden: false },
      { input: "[[1,0]]", expectedOutput: "[[0,0]]", isHidden: true },
    ],
    starterCode: {
      python: `def setZeroes(matrix: list[list[int]]) -> None:\n    # Modify matrix in-place\n    pass\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    void setZeroes(vector<vector<int>>& matrix) {\n        // Modify matrix in-place\n    }\n};\n`,
      javascript: `/**\n * @param {number[][]} matrix\n * @return {void} Do not return anything, modify matrix in-place.\n */\nfunction setZeroes(matrix) {\n  // Write your solution here\n}\n`,
    },
  },
  "two-sum": {
    description:
      "Given an array of integers `nums` and an integer `target`, return **indices of the two numbers** such that they add up to `target`.\n\nAssume each input has exactly one solution, and you may not use the same element twice.",
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i], target <= 10^9",
      "Aim for O(n) time complexity using a HashMap",
    ],
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "nums[0] + nums[1] == 9" },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
    ],
    testCases: [
      { input: "nums = [2,7,11,15], target = 9", expectedOutput: "[0,1]", isHidden: false },
      { input: "nums = [3,2,4], target = 6", expectedOutput: "[1,2]", isHidden: false },
      { input: "nums = [3,3], target = 6", expectedOutput: "[0,1]", isHidden: true },
    ],
    starterCode: {
      python: `def twoSum(nums: list[int], target: int) -> list[int]:\n    # Write your solution here\n    pass\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your solution here\n    }\n};\n`,
      javascript: `function twoSum(nums, target) {\n  // Write your solution here\n}\n`,
    },
  },
  "maximum-subarray": {
    description:
      "Given an integer array `nums`, find the **contiguous subarray** with the largest sum, and return its sum.\n\nUse **Kadane's Algorithm** to solve this in linear time.",
    constraints: [
      "1 <= nums.length <= 10^5",
      "-10^4 <= nums[i] <= 10^4",
      "Target Time: O(n), Space: O(1)",
    ],
    examples: [
      { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6", explanation: "Subarray [4,-1,2,1] has the largest sum 6." },
      { input: "nums = [-1]", output: "-1", explanation: "All negative numbers: return the largest single element." },
    ],
    testCases: [
      { input: "[-2,1,-3,4,-1,2,1,-5,4]", expectedOutput: "6", isHidden: false },
      { input: "[1]", expectedOutput: "1", isHidden: false },
      { input: "[-5,-2,-8]", expectedOutput: "-2", isHidden: true },
    ],
    starterCode: {
      python: `def maxSubArray(nums: list[int]) -> int:\n    # Kadane's Algorithm\n    pass\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    int maxSubArray(vector<int>& nums) {\n        // Kadane's Algorithm\n    }\n};\n`,
      javascript: `function maxSubArray(nums) {\n  // Kadane's Algorithm\n}\n`,
    },
  },
  "best-time-to-buy-and-sell-stock": {
    description:
      "You are given an array `prices` where `prices[i]` is the price of a given stock on the `i`-th day.\n\nMaximize your profit by choosing a **single day to buy** and a **different day in the future to sell**. Return `0` if no profit is possible.",
    constraints: [
      "1 <= prices.length <= 10^5",
      "0 <= prices[i] <= 10^4",
      "Target Time: O(n), Space: O(1)",
    ],
    examples: [
      { input: "prices = [7,1,5,3,6,4]", output: "5", explanation: "Buy at 1, sell at 6 -> profit = 5." },
      { input: "prices = [7,6,4,3,1]", output: "0", explanation: "Prices only fall, so no profit is possible." },
    ],
    testCases: [
      { input: "[7,1,5,3,6,4]", expectedOutput: "5", isHidden: false },
      { input: "[7,6,4,3,1]", expectedOutput: "0", isHidden: false },
      { input: "[2,4,1]", expectedOutput: "2", isHidden: true },
    ],
    starterCode: {
      python: `def maxProfit(prices: list[int]) -> int:\n    # Track minimum price seen so far\n    pass\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    int maxProfit(vector<int>& prices) {\n        // Track minimum price seen so far\n    }\n};\n`,
      javascript: `function maxProfit(prices) {\n  // Track minimum price seen so far\n}\n`,
    },
  },
  "sort-colors": {
    description:
      "Given an array `nums` with `n` objects colored red (`0`), white (`1`), or blue (`2`), sort them **in-place** so objects of the same color are adjacent.\n\nDo not use the built-in sort function. Use the **Dutch National Flag** 3-pointer algorithm.",
    constraints: [
      "1 <= nums.length <= 300",
      "nums[i] is 0, 1, or 2",
      "Single pass O(n) time, O(1) extra space",
    ],
    examples: [
      { input: "nums = [2,0,2,1,1,0]", output: "[0,0,1,1,2,2]" },
      { input: "nums = [2,0,1]", output: "[0,1,2]" },
    ],
    testCases: [
      { input: "[2,0,2,1,1,0]", expectedOutput: "[0,0,1,1,2,2]", isHidden: false },
      { input: "[2,0,1]", expectedOutput: "[0,1,2]", isHidden: false },
      { input: "[0]", expectedOutput: "[0]", isHidden: true },
    ],
    starterCode: {
      python: `def sortColors(nums: list[int]) -> None:\n    # Use low, mid, high pointers\n    pass\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    void sortColors(vector<int>& nums) {\n        // Use low, mid, high pointers\n    }\n};\n`,
      javascript: `function sortColors(nums) {\n  // Use low, mid, high pointers\n}\n`,
    },
  },
  "valid-parentheses": {
    description:
      "Given a string `s` containing just `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is **valid** (every open bracket is closed by the same type in the correct order).",
    constraints: [
      "1 <= s.length <= 10^4",
      "s consists only of parentheses characters",
      "Target Time: O(n), Space: O(n) using a Stack",
    ],
    examples: [
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
    ],
    testCases: [
      { input: "()[]{}", expectedOutput: "true", isHidden: false },
      { input: "(]", expectedOutput: "false", isHidden: false },
      { input: "([{}])", expectedOutput: "true", isHidden: true },
    ],
    starterCode: {
      python: `def isValid(s: str) -> bool:\n    # Use a stack\n    pass\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool isValid(string s) {\n        // Use a stack\n    }\n};\n`,
      javascript: `function isValid(s) {\n  // Use a stack\n}\n`,
    },
  },
  "valid-anagram": {
    description:
      "Given two strings `s` and `t`, return `true` if `t` is an **anagram** of `s`, and `false` otherwise.",
    constraints: [
      "1 <= s.length, t.length <= 5 * 10^4",
      "Lowercase English letters only",
      "Target Time: O(n), Space: O(1) using a 26-letter frequency array",
    ],
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: "true" },
      { input: 's = "rat", t = "car"', output: "false" },
    ],
    testCases: [
      { input: "anagram, nagaram", expectedOutput: "true", isHidden: false },
      { input: "rat, car", expectedOutput: "false", isHidden: false },
      { input: "ab, a", expectedOutput: "false", isHidden: true },
    ],
    starterCode: {
      python: `def isAnagram(s: str, t: str) -> bool:\n    # Count character frequencies\n    pass\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool isAnagram(string s, string t) {\n        // Count character frequencies\n    }\n};\n`,
      javascript: `function isAnagram(s, t) {\n  // Count character frequencies\n}\n`,
    },
  },
  "climbing-stairs": {
    description:
      "You are climbing a staircase with `n` steps. Each time you can climb **1** or **2** steps. Return the number of **distinct ways** to reach the top.",
    constraints: [
      "1 <= n <= 45",
      "Solve with 1D DP / Fibonacci optimization",
      "Target Time: O(n), Space: O(1)",
    ],
    examples: [
      { input: "n = 2", output: "2", explanation: "1+1 or 2" },
      { input: "n = 3", output: "3", explanation: "1+1+1, 1+2, or 2+1" },
    ],
    testCases: [
      { input: "n = 2", expectedOutput: "2", isHidden: false },
      { input: "n = 3", expectedOutput: "3", isHidden: false },
      { input: "n = 5", expectedOutput: "8", isHidden: true },
    ],
    starterCode: {
      python: `def climbStairs(n: int) -> int:\n    # Bottom-up DP\n    pass\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    int climbStairs(int n) {\n        // Bottom-up DP\n    }\n};\n`,
      javascript: `function climbStairs(n) {\n  // Bottom-up DP\n}\n`,
    },
  },
  "reverse-linked-list": {
    description:
      "Given the `head` of a singly linked list, **reverse the list**, and return the reversed list.",
    constraints: [
      "0 <= number of nodes <= 5000",
      "Handle empty list and single node cleanly",
      "Target Time: O(n), Space: O(1) iterative",
    ],
    examples: [
      { input: "head = [1,2,3,4,5]", output: "[5,4,3,2,1]" },
      { input: "head = []", output: "[]" },
    ],
    testCases: [
      { input: "[1,2,3,4,5]", expectedOutput: "[5,4,3,2,1]", isHidden: false },
      { input: "[1,2]", expectedOutput: "[2,1]", isHidden: false },
      { input: "[]", expectedOutput: "[]", isHidden: true },
    ],
    starterCode: {
      python: `def reverseList(head):\n    # Use prev, curr pointers\n    pass\n`,
      cpp: `class Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        // Use prev, curr pointers\n    }\n};\n`,
      javascript: `function reverseList(head) {\n  // Use prev, curr pointers\n}\n`,
    },
  },
  "binary-search": {
    description:
      "Given a **sorted** array of integers `nums` and an integer `target`, return the index of `target` if it exists, otherwise return `-1`. Must run in **`O(log n)`** time.",
    constraints: [
      "1 <= nums.length <= 10^4",
      "All integers in nums are unique and sorted ascending",
      "Avoid overflow: mid = low + (high - low) // 2",
    ],
    examples: [
      { input: "nums = [-1,0,3,5,9,12], target = 9", output: "4" },
      { input: "nums = [-1,0,3,5,9,12], target = 2", output: "-1" },
    ],
    testCases: [
      { input: "[-1,0,3,5,9,12], target = 9", expectedOutput: "4", isHidden: false },
      { input: "[-1,0,3,5,9,12], target = 2", expectedOutput: "-1", isHidden: false },
      { input: "[5], target = 5", expectedOutput: "0", isHidden: true },
    ],
    starterCode: {
      python: `def search(nums: list[int], target: int) -> int:\n    # Classic binary search\n    pass\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        // Classic binary search\n    }\n};\n`,
      javascript: `function search(nums, target) {\n  // Classic binary search\n}\n`,
    },
  },
};

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return fenced ? fenced[1].trim() : trimmed;
}

function buildDefaultPack(q: CatalogQuestion): GeneratedProblemPack {
  return {
    description: `Solve **${q.title}** using the **${q.pattern}** pattern (${q.topic}).\n\nWrite a clean, optimal solution in your selected language, handle edge cases carefully, and aim for optimal time and space complexity.`,
    constraints: [
      "1 <= n <= 10^5 (handle small & empty edge cases safely)",
      "Avoid O(n^2) brute force when a linear or O(n log n) approach exists",
      "Return the exact expected output format",
    ],
    examples: [
      { input: "Sample Input 1", output: "Expected Output 1", explanation: "Standard valid case." },
      { input: "Sample Input 2 (Edge Case)", output: "Expected Output 2", explanation: "Boundary or minimal input case." },
    ],
    testCases: [
      { input: "Standard Case", expectedOutput: "Valid Output", isHidden: false },
      { input: "Edge Case (minimal/empty)", expectedOutput: "Valid Output", isHidden: false },
      { input: "Large Constraint Case", expectedOutput: "Optimal O(n)/O(n log n) Output", isHidden: true },
    ],
    starterCode: {
      python: `def solve(nums):\n    # ${q.title} (${q.pattern})\n    # Write your solution here\n    pass\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    // ${q.title} (${q.pattern})\n    void solve() {\n        // Write your solution here\n    }\n};\n`,
      javascript: `/**\n * ${q.title} (${q.pattern})\n */\nfunction solve(nums) {\n  // Write your solution here\n}\n`,
    },
  };
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const normalizedSlug = slug.toLowerCase().trim();

  let question: CatalogQuestion | null = null;
  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const doc = await DsaQuestion.findOne({ slug: normalizedSlug }).lean();
      if (doc) question = doc as unknown as CatalogQuestion;
    } catch {
      // Fallback to local JSON
    }
  }

  const local = loadLocalCatalog();
  if (!question) {
    question = local.questions.find((item) => item.slug === normalizedSlug) ?? null;
  }

  if (!question) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  const topicNorm = question.topic.toLowerCase();
  const topicNotes = local.notes.filter((n) => n.topic.toLowerCase() === topicNorm);

  let pack = CURATED_PROBLEMS[normalizedSlug] ?? problemCache.get(normalizedSlug);
  if (!pack) {
    try {
      const llm = getLLMProvider();
      const res = await llm.generate(
        `You are a coding problem author. Return ONLY valid JSON with keys:
- description (string, concise clear LeetCode-style problem statement in markdown)
- constraints (string[], 3-4 items)
- examples (array of {input, output, explanation}, 2 items)
- testCases (array of {input, expectedOutput, isHidden}, 3 items: 2 visible, 1 hidden edge/large case)
- starterCode ({python, cpp, javascript} strings with function signature matching the problem)`,
        [
          {
            role: "user",
            content: `Problem: ${question.title}\nDifficulty: ${question.difficulty}\nTopic: ${question.topic}\nPattern: ${question.pattern}`,
          },
        ],
        { jsonMode: true }
      );
      const parsed = JSON.parse(extractJsonText(res.rawText)) as Partial<GeneratedProblemPack>;
      if (parsed.description && Array.isArray(parsed.testCases) && parsed.starterCode) {
        pack = {
          description: parsed.description,
          constraints: Array.isArray(parsed.constraints) ? parsed.constraints : buildDefaultPack(question).constraints,
          examples: Array.isArray(parsed.examples) ? parsed.examples : buildDefaultPack(question).examples,
          testCases: parsed.testCases.slice(0, 5).map((t) => ({
            input: String(t.input ?? ""),
            expectedOutput: String(t.expectedOutput ?? ""),
            isHidden: Boolean(t.isHidden),
          })),
          starterCode: {
            python: parsed.starterCode.python || buildDefaultPack(question).starterCode.python,
            cpp: parsed.starterCode.cpp || buildDefaultPack(question).starterCode.cpp,
            javascript: parsed.starterCode.javascript || buildDefaultPack(question).starterCode.javascript,
          },
        };
        problemCache.set(normalizedSlug, pack);
      }
    } catch {
      // Fallback cleanly to deterministic problem pack
    }
  }

  if (!pack) {
    pack = buildDefaultPack(question);
    problemCache.set(normalizedSlug, pack);
  }

  return NextResponse.json({
    question,
    problem: pack,
    notes: topicNotes,
  });
}
