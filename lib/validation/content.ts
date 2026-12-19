import { z } from "zod";

export const courseCreateSchema = z.object({
  title: z.string().trim().min(3).max(150),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens")
    .min(3)
    .max(100),
  description: z.string().trim().min(10).max(2000),
  difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  tags: z.array(z.string().trim().min(1)).default([]),
  published: z.boolean().default(false),
});

export const courseUpdateSchema = courseCreateSchema.partial();

export const topicCreateSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().max(500).optional(),
  order: z.number().int().min(0).default(0),
});

export const topicUpdateSchema = topicCreateSchema.omit({ courseId: true }).partial();

export const lessonCreateSchema = z.object({
  topicId: z.string().min(1),
  title: z.string().trim().min(2).max(150),
  markdownContent: z.string().min(1),
  order: z.number().int().min(0).default(0),
});

export const lessonUpdateSchema = lessonCreateSchema.omit({ topicId: true }).partial();

export const testCaseSchema = z.object({
  input: z.string().default(""),
  expectedOutput: z.string().min(0),
  isHidden: z.boolean().default(false),
  weight: z.number().min(0).default(1),
});

export const exerciseCreateSchema = z.object({
  topicId: z.string().min(1),
  title: z.string().trim().min(2).max(150),
  description: z.string().min(1),
  difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  conceptTags: z.array(z.string().trim().min(1)).default([]),
  constraints: z.string().optional(),
  sampleIO: z
    .array(
      z.object({
        input: z.string().default(""),
        output: z.string(),
        explanation: z.string().optional(),
      })
    )
    .default([]),
  starterCode: z.record(z.string(), z.string()).default({}),
  testCases: z.array(testCaseSchema).min(1, "At least one test case is required"),
  limits: z
    .object({
      timeLimitMs: z.number().int().min(250).max(10000).default(2000),
      memoryLimitMb: z.number().int().min(32).max(512).default(128),
      strictOutput: z.boolean().default(false),
    })
    .default({ timeLimitMs: 2000, memoryLimitMb: 128, strictOutput: false }),
  referenceSolution: z.record(z.string(), z.string()).optional(),
  published: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

export const exerciseUpdateSchema = exerciseCreateSchema.omit({ topicId: true }).partial();

export const enrollSchema = z.object({
  courseId: z.string().min(1),
});

export const lessonProgressSchema = z.object({
  lessonId: z.string().min(1),
});
