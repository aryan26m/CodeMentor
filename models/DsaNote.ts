import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IDsaNote extends Document {
  slug: string;
  title: string;
  topic: string;
  pattern?: string;
  language: "ALL" | "PYTHON" | "CPP" | "JAVASCRIPT";
  summary: string;
  markdown: string;
  externalUrl?: string;
  sourceFile?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DsaNoteSchema = new Schema<IDsaNote>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    topic: { type: String, required: true, index: true },
    pattern: { type: String },
    language: {
      type: String,
      enum: ["ALL", "PYTHON", "CPP", "JAVASCRIPT"],
      default: "ALL",
      index: true,
    },
    summary: { type: String, required: true },
    markdown: { type: String, required: true },
    externalUrl: { type: String },
    sourceFile: { type: String },
  },
  { timestamps: true }
);

export const DsaNote: Model<IDsaNote> =
  mongoose.models.DsaNote ||
  mongoose.model<IDsaNote>("DsaNote", DsaNoteSchema, "dsanotes");
