import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface ITopic extends Document {
  courseId: Types.ObjectId;
  title: string;
  description?: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const TopicSchema = new Schema<ITopic>(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true },
    order: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

TopicSchema.index({ courseId: 1, order: 1 });

export const Topic: Model<ITopic> =
  mongoose.models.Topic || mongoose.model<ITopic>("Topic", TopicSchema);
