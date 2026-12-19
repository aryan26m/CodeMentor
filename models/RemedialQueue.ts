import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IRemedialDetourItem {
  kind: "QUESTION" | "NOTE" | "HINT" | "COURSE";
  refSlug: string;
  title: string;
  url?: string;
  reason: string;
  completed: boolean;
}

export interface IRemedialQueue extends Document {
  userId: Types.ObjectId;
  sheetTag: string;
  stuckQuestionSlug: string;
  topic: string;
  pattern: string;
  triggerReason: string;
  errorType: string;
  items: IRemedialDetourItem[];
  status: "ACTIVE" | "COMPLETED" | "DISMISSED";
  createdAt: Date;
  updatedAt: Date;
}

const RemedialDetourItemSchema = new Schema<IRemedialDetourItem>(
  {
    kind: {
      type: String,
      enum: ["QUESTION", "NOTE", "HINT", "COURSE"],
      required: true,
    },
    refSlug: { type: String, required: true },
    title: { type: String, required: true },
    url: { type: String },
    reason: { type: String, required: true },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
);

const RemedialQueueSchema = new Schema<IRemedialQueue>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sheetTag: { type: String, required: true },
    stuckQuestionSlug: { type: String, required: true },
    topic: { type: String, required: true },
    pattern: { type: String, required: true },
    triggerReason: { type: String, required: true },
    errorType: { type: String, default: "NONE" },
    items: { type: [RemedialDetourItemSchema], default: [] },
    status: {
      type: String,
      enum: ["ACTIVE", "COMPLETED", "DISMISSED"],
      default: "ACTIVE",
      index: true,
    },
  },
  { timestamps: true }
);

RemedialQueueSchema.index({ userId: 1, stuckQuestionSlug: 1, status: 1 });

export const RemedialQueue: Model<IRemedialQueue> =
  mongoose.models.RemedialQueue ||
  mongoose.model<IRemedialQueue>("RemedialQueue", RemedialQueueSchema, "remedialqueues");
