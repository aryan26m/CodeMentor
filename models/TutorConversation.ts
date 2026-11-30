import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface ITutorMessage {
  role: "user" | "assistant";
  content: string;
  hintLevel?: 1 | 2 | 3;
  mistakeCategory?: string;
  createdAt: Date;
}

export interface ITutorConversation extends Document {
  userId: Types.ObjectId;
  exerciseId?: Types.ObjectId;
  messages: ITutorMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const MAX_MESSAGES_PER_CONVERSATION = 50;

const TutorMessageSchema = new Schema<ITutorMessage>(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    hintLevel: { type: Number, enum: [1, 2, 3] },
    mistakeCategory: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const TutorConversationSchema = new Schema<ITutorConversation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    exerciseId: { type: Schema.Types.ObjectId, ref: "Exercise" },
    // Embedded & capped so a single document never approaches the 16 MB BSON limit
    messages: { type: [TutorMessageSchema], default: [] },
  },
  { timestamps: true }
);

TutorConversationSchema.pre("save", function () {
  if (this.messages.length > MAX_MESSAGES_PER_CONVERSATION) {
    this.messages = this.messages.slice(-MAX_MESSAGES_PER_CONVERSATION);
  }
});

TutorConversationSchema.index({ userId: 1, exerciseId: 1 });

export const TutorConversation: Model<ITutorConversation> =
  mongoose.models.TutorConversation ||
  mongoose.model<ITutorConversation>(
    "TutorConversation",
    TutorConversationSchema,
    "tutorconversations"
  );
