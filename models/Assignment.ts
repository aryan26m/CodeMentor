import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IAssignment extends Document {
  classroomId: Types.ObjectId;
  title: string;
  exerciseIds: Types.ObjectId[];
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AssignmentSchema = new Schema<IAssignment>(
  {
    classroomId: {
      type: Schema.Types.ObjectId,
      ref: "Classroom",
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    exerciseIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "Exercise" }],
      default: [],
    },
    dueDate: { type: Date, required: true },
  },
  { timestamps: true }
);

AssignmentSchema.index({ classroomId: 1, dueDate: 1 });

export const Assignment: Model<IAssignment> =
  mongoose.models.Assignment ||
  mongoose.model<IAssignment>("Assignment", AssignmentSchema);
