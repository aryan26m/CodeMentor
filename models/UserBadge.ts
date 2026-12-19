import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IUserBadge extends Document {
  userId: Types.ObjectId;
  badgeId: Types.ObjectId;
  awardedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserBadgeSchema = new Schema<IUserBadge>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    badgeId: { type: Schema.Types.ObjectId, ref: "Badge", required: true },
    awardedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

UserBadgeSchema.index({ userId: 1, badgeId: 1 }, { unique: true });

export const UserBadge: Model<IUserBadge> =
  mongoose.models.UserBadge ||
  mongoose.model<IUserBadge>("UserBadge", UserBadgeSchema, "userbadges");
