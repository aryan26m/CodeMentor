import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IDsaSuggestionFeedback extends Document {
  userId: Types.ObjectId;
  questionSlug?: string;
  recommendedSlug?: string;
  recommendedAction: string;
  decisionPath: string[];
  featuresSnapshot: Record<string, string | number | boolean>;
  accepted: boolean;
  solved?: boolean;
  errorType?: string;
  actualTimeMinutes?: number;
  expectedTimeMinutes?: number;
  timeRatio?: number;
  hintsUsed?: number;
  passedFirstTry?: boolean;
  mastered?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DsaSuggestionFeedbackSchema = new Schema<IDsaSuggestionFeedback>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    questionSlug: { type: String },
    recommendedSlug: { type: String },
    recommendedAction: { type: String, required: true, index: true },
    decisionPath: { type: [String], default: [] },
    featuresSnapshot: { type: Schema.Types.Mixed, default: {} },
    accepted: { type: Boolean, default: true },
    solved: { type: Boolean },
    errorType: { type: String },
    actualTimeMinutes: { type: Number },
    expectedTimeMinutes: { type: Number },
    timeRatio: { type: Number },
    hintsUsed: { type: Number, default: 0 },
    passedFirstTry: { type: Boolean },
    mastered: { type: Boolean },
  },
  { timestamps: true }
);

export const DsaSuggestionFeedback: Model<IDsaSuggestionFeedback> =
  mongoose.models.DsaSuggestionFeedback ||
  mongoose.model<IDsaSuggestionFeedback>(
    "DsaSuggestionFeedback",
    DsaSuggestionFeedbackSchema,
    "dsasuggestionfeedbacks"
  );
