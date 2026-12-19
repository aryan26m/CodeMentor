import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export type RoadmapNodeStatus = "NOT_STARTED" | "LEARNING" | "COMPLETED";

export interface IRoadmapProgress extends Document {
  userId: Types.ObjectId;
  roadmapSlug: string;
  nodeStatuses: Map<string, RoadmapNodeStatus>;
  createdAt: Date;
  updatedAt: Date;
}

const RoadmapProgressSchema = new Schema<IRoadmapProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    roadmapSlug: { type: String, required: true, index: true },
    nodeStatuses: {
      type: Map,
      of: { type: String, enum: ["NOT_STARTED", "LEARNING", "COMPLETED"] },
      default: {},
    },
  },
  { timestamps: true }
);

RoadmapProgressSchema.index({ userId: 1, roadmapSlug: 1 }, { unique: true });

export const RoadmapProgress: Model<IRoadmapProgress> =
  mongoose.models.RoadmapProgress ||
  mongoose.model<IRoadmapProgress>("RoadmapProgress", RoadmapProgressSchema, "roadmapprogresses");
