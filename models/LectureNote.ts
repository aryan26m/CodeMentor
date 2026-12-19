import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface ILectureNoteConcept {
  term: string;
  explanation: string;
}

export interface ILectureNoteCodeExample {
  title: string;
  language: string;
  code: string;
  explanation: string;
}

export interface ILectureNote extends Document {
  userId: Types.ObjectId;
  sourceType: "VIDEO" | "LESSON" | "CUSTOM";
  sourceId: string;
  title: string;
  courseSlug?: string;
  topicTitle?: string;
  summary: string;
  keyConcepts: ILectureNoteConcept[];
  codeExamples: ILectureNoteCodeExample[];
  commonPitfalls: string[];
  quickTakeaways: string[];
  markdownContent: string;
  provider: "gemini" | "openai" | "fallback";
  bookmarked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LectureNoteSchema = new Schema<ILectureNote>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    sourceType: {
      type: String,
      enum: ["VIDEO", "LESSON", "CUSTOM"],
      required: true,
    },
    sourceId: { type: String, required: true },
    title: { type: String, required: true },
    courseSlug: { type: String },
    topicTitle: { type: String },
    summary: { type: String, required: true },
    keyConcepts: [
      {
        term: { type: String, required: true },
        explanation: { type: String, required: true },
      },
    ],
    codeExamples: [
      {
        title: { type: String, required: true },
        language: { type: String, default: "python" },
        code: { type: String, required: true },
        explanation: { type: String, required: true },
      },
    ],
    commonPitfalls: [{ type: String }],
    quickTakeaways: [{ type: String }],
    markdownContent: { type: String, required: true },
    provider: {
      type: String,
      enum: ["gemini", "openai", "fallback"],
      default: "gemini",
    },
    bookmarked: { type: Boolean, default: true },
  },
  { timestamps: true }
);

LectureNoteSchema.index({ userId: 1, sourceType: 1, sourceId: 1 });
LectureNoteSchema.index({ userId: 1, createdAt: -1 });

export const LectureNote: Model<ILectureNote> =
  mongoose.models.LectureNote ||
  mongoose.model<ILectureNote>(
    "LectureNote",
    LectureNoteSchema,
    "lecturenotes"
  );
