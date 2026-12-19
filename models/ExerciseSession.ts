import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IExerciseSession extends Document {
  userId: Types.ObjectId;
  exerciseId: Types.ObjectId;
  activeSeconds: number;
  lastHeartbeatAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ExerciseSessionSchema = new Schema<IExerciseSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    exerciseId: {
      type: Schema.Types.ObjectId,
      ref: "Exercise",
      required: true,
    },
    activeSeconds: { type: Number, default: 0, min: 0 },
    lastHeartbeatAt: { type: Date },
  },
  { timestamps: true }
);

ExerciseSessionSchema.index({ userId: 1, exerciseId: 1 }, { unique: true });

export const ExerciseSession: Model<IExerciseSession> =
  mongoose.models.ExerciseSession ||
  mongoose.model<IExerciseSession>(
    "ExerciseSession",
    ExerciseSessionSchema,
    "exercisesessions"
  );
