import mongoose, { Schema, models, model } from "mongoose";

export type Platform = "instagram" | "youtube";

export interface IWatchSession {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  platform: Platform;
  contentId: string;
  contentUrl: string;
  startedAt: Date;
  endedAt: Date;
  watchDuration: number; // seconds
  sessionId: string; // groups a run of consecutive scrolling on one platform
  date: string; // YYYY-MM-DD, in the user's local day as reported by the extension
  createdAt: Date;
}

const WatchSessionSchema = new Schema<IWatchSession>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  platform: { type: String, enum: ["instagram", "youtube"], required: true },
  contentId: { type: String, required: true },
  contentUrl: { type: String, required: true },
  startedAt: { type: Date, required: true },
  endedAt: { type: Date, required: true },
  watchDuration: { type: Number, required: true },
  sessionId: { type: String, required: true, index: true },
  date: { type: String, required: true, index: true },
  createdAt: { type: Date, default: Date.now },
});

// Prevent counting the exact same piece of content twice within one scroll session.
WatchSessionSchema.index(
  { userId: 1, sessionId: 1, contentId: 1 },
  { unique: true }
);

export default models.WatchSession ||
  model<IWatchSession>("WatchSession", WatchSessionSchema);
