import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { Difficulty } from "./Course";

export interface ITestCase {
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  weight: number;
}

export interface IExerciseLimits {
  timeLimitMs: number;
  memoryLimitMb: number;
  strictOutput: boolean;
}

export interface IExercise extends Document {
  topicId: Types.ObjectId;
  title: string;
  description: string;
  difficulty: Difficulty;
  conceptTags: string[];
  constraints?: string;
  sampleIO?: { input: string; output: string; explanation?: string }[];
  starterCode: Map<string, string>;
  testCases: ITestCase[];
  limits: IExerciseLimits;
  referenceSolution?: Map<string, string>;
  published: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const TestCaseSchema = new Schema<ITestCase>(
  {
    input: { type: String, default: "" },
    expectedOutput: { type: String, required: true },
    isHidden: { type: Boolean, default: false },
    weight: { type: Number, default: 1, min: 0 },
  },
  { _id: true }
);

const ExerciseSchema = new Schema<IExercise>(
  {
    topicId: {
      type: Schema.Types.ObjectId,
      ref: "Topic",
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
      default: "BEGINNER",
      required: true,
    },
    conceptTags: { type: [String], default: [] },
    constraints: { type: String },
    sampleIO: {
      type: [
        {
          input: { type: String, default: "" },
          output: { type: String, required: true },
          explanation: { type: String },
        },
      ],
      default: [],
    },
    starterCode: {
      type: Map,
      of: String,
      default: {},
    },
    // Embedded test cases: always loaded with the exercise for judging
    testCases: {
      type: [TestCaseSchema],
      default: [],
    },
    limits: {
      timeLimitMs: { type: Number, default: 2000, min: 250, max: 10000 },
      memoryLimitMb: { type: Number, default: 128, min: 32, max: 512 },
      strictOutput: { type: Boolean, default: false },
    },
    // Never sent to client; excluded from default queries
    referenceSolution: {
      type: Map,
      of: String,
      select: false,
    },
    published: { type: Boolean, default: false },
    order: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

ExerciseSchema.index({ topicId: 1, published: 1, order: 1 });
ExerciseSchema.index({ conceptTags: 1 });

export const Exercise: Model<IExercise> =
  mongoose.models.Exercise ||
  mongoose.model<IExercise>("Exercise", ExerciseSchema);
