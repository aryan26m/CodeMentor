import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IFeedbackReport extends Document {
  userId: Types.ObjectId;
  exerciseId: Types.ObjectId;
  category: "WRONG_TEST" | "UNCLEAR_PROMPT" | "TYPO" | "OTHER";
  text: string;
  status: "OPEN" | "RESOLVED";
  createdAt: Date;
  updatedAt: Date;
}

const FeedbackReportSchema = new Schema<IFeedbackReport>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    exerciseId: {
      type: Schema.Types.ObjectId,
      ref: "Exercise",
      required: true,
    },
    category: {
      type: String,
      enum: ["WRONG_TEST", "UNCLEAR_PROMPT", "TYPO", "OTHER"],
      default: "OTHER",
    },
    text: { type: String, required: true, maxlength: 2000 },
    status: { type: String, enum: ["OPEN", "RESOLVED"], default: "OPEN" },
  },
  { timestamps: true }
);

FeedbackReportSchema.index({ exerciseId: 1, status: 1 });

export const FeedbackReport: Model<IFeedbackReport> =
  mongoose.models.FeedbackReport ||
  mongoose.model<IFeedbackReport>(
    "FeedbackReport",
    FeedbackReportSchema,
    "feedbackreports"
  );
