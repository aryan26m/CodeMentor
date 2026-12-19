import mongoose, { Schema, type Document, type Model } from "mongoose";

export type DsaDifficulty = "EASY" | "MEDIUM" | "HARD";
export type DsaTrack = "DSA" | "LANGUAGE";
export type DsaLanguage = "PYTHON" | "CPP" | "JAVASCRIPT";

export interface IDsaQuestion extends Document {
  slug: string;
  title: string;
  leetcodeId?: number;
  url?: string;
  track: DsaTrack;
  supportedLanguages: DsaLanguage[];
  difficulty: DsaDifficulty;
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
    topic: { type: String, required: true, index: true },
    pattern: { type: String, required: true, index: true },
    acceptanceRate: { type: Number },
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
      enum: ["DSA_SHEET", "LEETCODE_CSV", "CURATED_LANG"],
      default: "LEETCODE_CSV",
    },
  },
  { timestamps: true }
);

DsaQuestionSchema.index({ topic: 1, difficulty: 1 });
DsaQuestionSchema.index({ topic: 1, pattern: 1 });

export const DsaQuestion: Model<IDsaQuestion> =
  mongoose.models.DsaQuestion ||
  mongoose.model<IDsaQuestion>("DsaQuestion", DsaQuestionSchema, "dsaquestions");
