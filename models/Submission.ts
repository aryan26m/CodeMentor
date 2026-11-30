import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { SupportedLanguage } from "./User";

export type SubmissionVerdict =
  | "PASSED"
  | "WRONG_ANSWER"
  | "RUNTIME_ERROR"
  | "TIME_LIMIT_EXCEEDED"
  | "MEMORY_LIMIT_EXCEEDED"
  | "COMPILATION_ERROR"
  | "SYSTEM_ERROR";

export interface ITestResult {
  testCaseIndex: number;
  isHidden: boolean;
  verdict: SubmissionVerdict;
  timeMs: number;
  memoryKb?: number;
  stdout?: string;
  stderr?: string;
  expectedOutput?: string;
}

export interface ISubmission extends Document {
  userId: Types.ObjectId;
  exerciseId: Types.ObjectId;
  language: SupportedLanguage;
  code: string;
  mode: "RUN" | "SUBMIT";
  verdict: SubmissionVerdict;
  score: number;
  results: ITestResult[];
  timeMs: number;
  memoryKb?: number;
  createdAt: Date;
  updatedAt: Date;
}

const TestResultSchema = new Schema<ITestResult>(
  {
    testCaseIndex: { type: Number, required: true },
    isHidden: { type: Boolean, default: false },
    verdict: {
      type: String,
      enum: [
        "PASSED",
        "WRONG_ANSWER",
        "RUNTIME_ERROR",
        "TIME_LIMIT_EXCEEDED",
        "MEMORY_LIMIT_EXCEEDED",
        "COMPILATION_ERROR",
        "SYSTEM_ERROR",
      ],
      required: true,
    },
    timeMs: { type: Number, default: 0 },
    memoryKb: { type: Number },
    stdout: { type: String },
    stderr: { type: String },
    expectedOutput: { type: String },
  },
  { _id: false }
);

const SubmissionSchema = new Schema<ISubmission>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    exerciseId: {
      type: Schema.Types.ObjectId,
      ref: "Exercise",
      required: true,
    },
    language: {
      type: String,
      enum: ["python", "javascript", "cpp", "java"],
      required: true,
    },
    code: { type: String, required: true },
    mode: { type: String, enum: ["RUN", "SUBMIT"], default: "SUBMIT" },
    verdict: {
      type: String,
      enum: [
        "PASSED",
        "WRONG_ANSWER",
        "RUNTIME_ERROR",
        "TIME_LIMIT_EXCEEDED",
        "MEMORY_LIMIT_EXCEEDED",
        "COMPILATION_ERROR",
        "SYSTEM_ERROR",
      ],
      required: true,
    },
    score: { type: Number, default: 0, min: 0, max: 100 },
    // Embedded array of per-test verdicts (always read with the submission)
    results: { type: [TestResultSchema], default: [] },
    timeMs: { type: Number, default: 0 },
    memoryKb: { type: Number },
  },
  { timestamps: true }
);

SubmissionSchema.index({ userId: 1, exerciseId: 1, createdAt: -1 });
SubmissionSchema.index({ createdAt: -1 });

export const Submission: Model<ISubmission> =
  mongoose.models.Submission ||
  mongoose.model<ISubmission>("Submission", SubmissionSchema);
