import mongoose, { Schema, type Document, type Model } from "mongoose";

export type UserRole = "LEARNER" | "ADMIN";
export type UserPlan = "FREE" | "PRO" | "INSTITUTION";
export type SupportedLanguage = "python" | "javascript" | "cpp" | "java";
export type LearnerRoleType =
  | "COLLEGE_STUDENT"
  | "PROFESSIONAL"
  | "SCHOOL_STUDENT"
  | "SELF_LEARNER";
export type PrimaryGoalType =
  | "DSA_INTERVIEWS"
  | "LEARN_LANGUAGE"
  | "COLLEGE_EXAMS"
  | "BUILD_PROJECTS";
export type UserSkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  plan: UserPlan;
  preferredLanguage: SupportedLanguage;
  onboardingCompleted: boolean;
  learnerRole?: LearnerRoleType;
  primaryGoal?: PrimaryGoalType;
  skillLevel?: UserSkillLevel;
  dailyGoalMinutes?: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["LEARNER", "ADMIN"],
      default: "LEARNER",
      required: true,
    },
    plan: {
      type: String,
      enum: ["FREE", "PRO", "INSTITUTION"],
      default: "FREE",
      required: true,
    },
    preferredLanguage: {
      type: String,
      enum: ["python", "javascript", "cpp", "java"],
      default: "python",
      required: true,
    },
    onboardingCompleted: { type: Boolean, default: false },
    learnerRole: {
      type: String,
      enum: ["COLLEGE_STUDENT", "PROFESSIONAL", "SCHOOL_STUDENT", "SELF_LEARNER"],
    },
    primaryGoal: {
      type: String,
      enum: ["DSA_INTERVIEWS", "LEARN_LANGUAGE", "COLLEGE_EXAMS", "BUILD_PROJECTS"],
    },
    skillLevel: {
      type: String,
      enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
    },
    dailyGoalMinutes: { type: Number, default: 45, min: 10, max: 480 },
    currentStreak: { type: Number, default: 0, min: 0 },
    longestStreak: { type: Number, default: 0, min: 0 },
    lastActiveAt: { type: Date },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
