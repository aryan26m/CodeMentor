import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IQuizQuestionItem {
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  selectedIndex?: number;
}

export interface IQuizAttempt extends Document {
  userId: Types.ObjectId;
  sourceType: "VIDEO" | "LESSON" | "TOPIC" | "CUSTOM";
  sourceId: string;
  title: string;
  courseSlug?: string;
  difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  questions: IQuizQuestionItem[];
  score: number;
  correctCount: number;
  totalQuestions: number;
  timeSpentSeconds: number;
  provider: "gemini" | "openai" | "fallback";
  createdAt: Date;
  updatedAt: Date;
}

const QuizAttemptSchema = new Schema<IQuizAttempt>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    sourceType: {
      type: String,
      enum: ["VIDEO", "LESSON", "TOPIC", "CUSTOM"],
      required: true,
    },
    sourceId: { type: String, required: true },
    title: { type: String, required: true },
    courseSlug: { type: String },
    difficulty: {
      type: String,
      enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
      default: "BEGINNER",
    },
    questions: [
      {
        question: { type: String, required: true },
        codeSnippet: { type: String },
        options: [{ type: String, required: true }],
        correctIndex: { type: Number, required: true },
        explanation: { type: String, required: true },
        selectedIndex: { type: Number },
      },
    ],
    score: { type: Number, required: true, min: 0, max: 100 },
    correctCount: { type: Number, required: true, min: 0 },
    totalQuestions: { type: Number, required: true, min: 1 },
    timeSpentSeconds: { type: Number, default: 0 },
    provider: {
      type: String,
      enum: ["gemini", "openai", "fallback"],
      default: "gemini",
    },
  },
  { timestamps: true }
);

QuizAttemptSchema.index({ userId: 1, createdAt: -1 });
QuizAttemptSchema.index({ userId: 1, sourceType: 1, sourceId: 1 });

export const QuizAttempt: Model<IQuizAttempt> =
  mongoose.models.QuizAttempt ||
  mongoose.model<IQuizAttempt>(
    "QuizAttempt",
    QuizAttemptSchema,
    "quizattempts"
  );
