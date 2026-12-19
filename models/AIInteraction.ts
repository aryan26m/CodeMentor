import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { MistakeCategory } from "./MistakeLog";

export interface IAIInteraction extends Document {
  userId: Types.ObjectId;
  exerciseId?: Types.ObjectId;
  promptVersion: string;
  provider: string;
  modelName: string;
  tokens: number;
  latencyMs: number;
  mistakeCategory: MistakeCategory;
  hintLevel?: 1 | 2 | 3;
  rating?: "UP" | "DOWN" | null;
  leakFlagged: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AIInteractionSchema = new Schema<IAIInteraction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    exerciseId: { type: Schema.Types.ObjectId, ref: "Exercise" },
    promptVersion: { type: String, required: true },
    provider: { type: String, required: true },
    modelName: { type: String, required: true },
    tokens: { type: Number, default: 0, min: 0 },
    latencyMs: { type: Number, default: 0, min: 0 },
    mistakeCategory: {
      type: String,
      enum: [
        "SYNTAX",
        "LOGIC",
        "CONCEPT_MISUNDERSTANDING",
        "EDGE_CASE",
        "PERFORMANCE",
        "INPUT_OUTPUT_FORMAT",
        "UNKNOWN",
      ],
      default: "UNKNOWN",
    },
    hintLevel: { type: Number, enum: [1, 2, 3] },
    rating: { type: String, enum: ["UP", "DOWN", null], default: null },
    leakFlagged: { type: Boolean, default: false },
  },
  { timestamps: true }
);

AIInteractionSchema.index({ userId: 1, createdAt: -1 });
AIInteractionSchema.index({ mistakeCategory: 1 });

export const AIInteraction: Model<IAIInteraction> =
  mongoose.models.AIInteraction ||
  mongoose.model<IAIInteraction>(
    "AIInteraction",
    AIInteractionSchema,
    "aiinteractions"
  );
