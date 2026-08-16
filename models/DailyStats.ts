import mongoose, { Schema, models, model } from "mongoose";

export interface IDailyStats {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  date: string; // YYYY-MM-DD
  instagramReels: number;
  youtubeShorts: number;
  totalViews: number;
  totalWatchTime: number; // seconds
  averageWatchTime: number; // seconds
  longestContinuousScrollSeconds: number;
  updatedAt: Date;
}

const DailyStatsSchema = new Schema<IDailyStats>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: String, required: true },
  instagramReels: { type: Number, default: 0 },
  youtubeShorts: { type: Number, default: 0 },
  totalViews: { type: Number, default: 0 },
  totalWatchTime: { type: Number, default: 0 },
  averageWatchTime: { type: Number, default: 0 },
  longestContinuousScrollSeconds: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now },
});

DailyStatsSchema.index({ userId: 1, date: 1 }, { unique: true });

export default models.DailyStats ||
  model<IDailyStats>("DailyStats", DailyStatsSchema);
