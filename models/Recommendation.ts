import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export type RecommendationType =
  | "REVISION_LESSON"
  | "EASIER_EXERCISE"
  | "PREREQUISITE_LESSON"
  | "TARGETED_MINI_LESSON"
  | "NEXT_TOPIC"
  | "HARDER_EXERCISE"
  | "STREAK_WARMUP"
  | "PLACEMENT_QUIZ";

export type RecommendationStatus = "ACTIVE" | "COMPLETED" | "DISMISSED";

export interface IRecommendation extends Document {
  userId: Types.ObjectId;
  type: RecommendationType;
  targetRef: Types.ObjectId;
  targetModel: "Course" | "Topic" | "Lesson" | "Exercise";
  reasonText: string;
  status: RecommendationStatus;
  createdAt: Date;
  updatedAt: Date;
}

const RecommendationSchema = new Schema<IRecommendation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: [
        "REVISION_LESSON",
        "EASIER_EXERCISE",
        "PREREQUISITE_LESSON",
        "TARGETED_MINI_LESSON",
        "NEXT_TOPIC",
        "HARDER_EXERCISE",
        "STREAK_WARMUP",
        "PLACEMENT_QUIZ",
      ],
      required: true,
    },
    targetRef: { type: Schema.Types.ObjectId, required: true },
    targetModel: {
      type: String,
      enum: ["Course", "Topic", "Lesson", "Exercise"],
      required: true,
    },
    reasonText: { type: String, required: true },
    status: {
      type: String,
      enum: ["ACTIVE", "COMPLETED", "DISMISSED"],
      default: "ACTIVE",
    },
  },
  { timestamps: true }
);

RecommendationSchema.index({ userId: 1, status: 1, createdAt: -1 });

export const Recommendation: Model<IRecommendation> =
  mongoose.models.Recommendation ||
  mongoose.model<IRecommendation>("Recommendation", RecommendationSchema);
