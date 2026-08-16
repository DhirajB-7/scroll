import mongoose, { Schema, models, model } from "mongoose";

export interface IUser {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  extensionToken: string;
  settings: {
    instagramTracking: boolean;
    youtubeTracking: boolean;
    liveToasts: boolean;
    minViewDurationSeconds: number;
    dailyLimit: number;
    theme: "dark" | "light";
  };
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  extensionToken: { type: String, required: true, unique: true },
  settings: {
    instagramTracking: { type: Boolean, default: true },
    youtubeTracking: { type: Boolean, default: true },
    liveToasts: { type: Boolean, default: true },
    minViewDurationSeconds: { type: Number, default: 2 },
    dailyLimit: { type: Number, default: 150 },
    theme: { type: String, enum: ["dark", "light"], default: "dark" },
  },
  createdAt: { type: Date, default: Date.now },
});

export default models.User || model<IUser>("User", UserSchema);
