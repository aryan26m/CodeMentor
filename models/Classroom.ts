import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IClassroom extends Document {
  teacherId: Types.ObjectId;
  name: string;
  inviteCode: string;
  members: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const ClassroomSchema = new Schema<IClassroom>(
  {
    teacherId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    inviteCode: { type: String, required: true, unique: true, trim: true },
    members: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
  },
  { timestamps: true }
);

ClassroomSchema.index({ teacherId: 1 });

export const Classroom: Model<IClassroom> =
  mongoose.models.Classroom ||
  mongoose.model<IClassroom>("Classroom", ClassroomSchema);
