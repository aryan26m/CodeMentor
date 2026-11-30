import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export type MistakeCategory =
  | "SYNTAX"
  | "LOGIC"
  | "CONCEPT_MISUNDERSTANDING"
  | "EDGE_CASE"
  | "PERFORMANCE"
  | "INPUT_OUTPUT_FORMAT"
  | "UNKNOWN";

export interface IMistakeLog extends Document {
  userId: Types.ObjectId;
  topicId: Types.ObjectId;
  category: MistakeCategory;
  count: number;
  createdAt: Date;
  updatedAt: Date;
}

const MistakeLogSchema = new Schema<IMistakeLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    topicId: { type: Schema.Types.ObjectId, ref: "Topic", required: true },
    category: {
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
      required: true,
    },
    count: { type: Number, default: 1, min: 0 },
  },
  { timestamps: true }
);

MistakeLogSchema.index(
  { userId: 1, topicId: 1, category: 1 },
  { unique: true }
);

export const MistakeLog: Model<IMistakeLog> =
  mongoose.models.MistakeLog ||
  mongoose.model<IMistakeLog>("MistakeLog", MistakeLogSchema, "mistakelogs");
