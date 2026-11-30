import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface ITopicMastery extends Document {
  userId: Types.ObjectId;
  topicId: Types.ObjectId;
  masteryScore: number;
  accuracy: number;
  firstTryRate: number;
  attempts: number;
  solvedCount: number;
  hintsUsed: number;
  avgTimeEfficiency: number;
  createdAt: Date;
  updatedAt: Date;
}

const TopicMasterySchema = new Schema<ITopicMastery>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    topicId: { type: Schema.Types.ObjectId, ref: "Topic", required: true },
    masteryScore: { type: Number, default: 0, min: 0, max: 100 },
    accuracy: { type: Number, default: 0, min: 0, max: 1 },
    firstTryRate: { type: Number, default: 0, min: 0, max: 1 },
    attempts: { type: Number, default: 0, min: 0 },
    solvedCount: { type: Number, default: 0, min: 0 },
    hintsUsed: { type: Number, default: 0, min: 0 },
    avgTimeEfficiency: { type: Number, default: 1, min: 0, max: 1 },
  },
  { timestamps: true }
);

TopicMasterySchema.index({ userId: 1, topicId: 1 }, { unique: true });

export const TopicMastery: Model<ITopicMastery> =
  mongoose.models.TopicMastery ||
  mongoose.model<ITopicMastery>(
    "TopicMastery",
    TopicMasterySchema,
    "topicmastery"
  );
