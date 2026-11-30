import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface ILesson extends Document {
  topicId: Types.ObjectId;
  title: string;
  markdownContent: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const LessonSchema = new Schema<ILesson>(
  {
    topicId: {
      type: Schema.Types.ObjectId,
      ref: "Topic",
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    markdownContent: { type: String, required: true },
    order: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

LessonSchema.index({ topicId: 1, order: 1 });

export const Lesson: Model<ILesson> =
  mongoose.models.Lesson || mongoose.model<ILesson>("Lesson", LessonSchema);
