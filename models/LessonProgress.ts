import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface ILessonProgress extends Document {
  userId: Types.ObjectId;
  lessonId: Types.ObjectId;
  completedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LessonProgressSchema = new Schema<ILessonProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    lessonId: { type: Schema.Types.ObjectId, ref: "Lesson", required: true },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

LessonProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

export const LessonProgress: Model<ILessonProgress> =
  mongoose.models.LessonProgress ||
  mongoose.model<ILessonProgress>(
    "LessonProgress",
    LessonProgressSchema,
    "lessonprogress"
  );
