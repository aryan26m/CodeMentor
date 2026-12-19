import mongoose, { Schema, type Document, type Model } from "mongoose";

export type Difficulty = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export interface ICourse extends Document {
  title: string;
  slug: string;
  description: string;
  difficulty: Difficulty;
  tags: string[];
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CourseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
      default: "BEGINNER",
      required: true,
    },
    tags: { type: [String], default: [] },
    published: { type: Boolean, default: false },
  },
  { timestamps: true }
);

CourseSchema.index({ published: 1, difficulty: 1 });
CourseSchema.index({ tags: 1 });

export const Course: Model<ICourse> =
  mongoose.models.Course || mongoose.model<ICourse>("Course", CourseSchema);
