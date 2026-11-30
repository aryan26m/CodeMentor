import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { SupportedLanguage } from "./User";

export interface IDraft extends Document {
  userId: Types.ObjectId;
  exerciseId: Types.ObjectId;
  language: SupportedLanguage;
  code: string;
  createdAt: Date;
  updatedAt: Date;
}

const DraftSchema = new Schema<IDraft>(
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
    code: { type: String, default: "" },
  },
  { timestamps: true }
);

DraftSchema.index(
  { userId: 1, exerciseId: 1, language: 1 },
  { unique: true }
);

export const Draft: Model<IDraft> =
  mongoose.models.Draft || mongoose.model<IDraft>("Draft", DraftSchema);
