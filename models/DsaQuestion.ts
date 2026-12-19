import mongoose, { Schema, type Document, type Model } from "mongoose";

export type DsaDifficulty = "EASY" | "MEDIUM" | "HARD";
export type DsaTrack = "DSA" | "LANGUAGE";
export type DsaLanguage = "PYTHON" | "CPP" | "JAVASCRIPT";
export type LearningStage = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "PROFESSIONAL";

export interface IDsaQuestion extends Document {
  slug: string;
  title: string;
  leetcodeId?: number;
  url?: string;
  track: DsaTrack;
  supportedLanguages: DsaLanguage[];
  difficulty: DsaDifficulty;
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
  createdAt: Date;
  updatedAt: Date;
}

const DsaQuestionSchema = new Schema<IDsaQuestion>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    leetcodeId: { type: Number },
    url: { type: String },
    track: {
      type: String,
      enum: ["DSA", "LANGUAGE"],
      default: "DSA",
      index: true,
    },
    supportedLanguages: {
      type: [String],
      enum: ["PYTHON", "CPP", "JAVASCRIPT"],
      default: ["PYTHON", "CPP", "JAVASCRIPT"],
    },
    difficulty: {
      type: String,
      enum: ["EASY", "MEDIUM", "HARD"],
      default: "MEDIUM",
      index: true,
    },
    learningStage: {
      type: String,
      enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED", "PROFESSIONAL"],
      default: "INTERMEDIATE",
      index: true,
    },
    orderRank: { type: Number, default: 9999, index: true },
    topic: { type: String, required: true, index: true },
    pattern: { type: String, required: true, index: true },
    patterns: { type: [String], default: [], index: true },
    acceptanceRate: { type: Number },
    companyFrequency: { type: Number, default: 0 },
    isStarter: { type: Boolean, default: false },
    sheetTags: { type: [String], default: [], index: true },
    sheetOrder: { type: Map, of: Number, default: {} },
    companyTags: { type: [String], default: [], index: true },
    errorFocusTags: { type: [String], default: [] },
    conceptNoteSlug: { type: String },
    noteLinksByLanguage: {
      python: { type: String },
      cpp: { type: String },
      js: { type: String },
    },
    referenceSolutions: {
      python: { type: String },
      cpp: { type: String },
      js: { type: String },
    },
    source: {
      type: String,
      enum: ["DSA_SHEET", "LEETCRACK", "LEETCODE_CSV", "CURATED_LANG"],
      default: "LEETCRACK",
    },
  },
  { timestamps: true }
);

DsaQuestionSchema.index({ topic: 1, learningStage: 1, orderRank: 1 });
DsaQuestionSchema.index({ topic: 1, patterns: 1, orderRank: 1 });

export const DsaQuestion: Model<IDsaQuestion> =
  mongoose.models.DsaQuestion ||
  mongoose.model<IDsaQuestion>("DsaQuestion", DsaQuestionSchema, "dsaquestions");
