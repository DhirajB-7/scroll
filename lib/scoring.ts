/**
 * Digital Wellbeing scoring system.
 *
 * Centralizes every threshold used to turn raw activity numbers into a
 * 0-100 score and a human-readable rating, so nothing is hard-coded
 * inline elsewhere in the app. To retune the model, edit DEFAULT_CONFIG
 * (or pass a custom config into computeWellbeingScore).
 */

export type WellbeingConfig = {
  /** View-count bands, in ascending order, each with a max (inclusive) view count and its label. */
  viewBands: { max: number; label: RatingLabel }[];
  /** Total daily views considered the "reference ceiling" for the 0-100 score. */
  referenceViewCeiling: number;
  /** Total daily watch time (minutes) considered the reference ceiling. */
  referenceWatchTimeMinutesCeiling: number;
  /** Longest continuous scroll session (minutes) considered the reference ceiling. */
  referenceContinuousScrollCeiling: number;
  /** Relative weight of each factor in the final score (should sum to 1). */
  weights: { views: number; watchTime: number; continuousScroll: number };
};

export type RatingLabel =
  | "Excellent"
  | "Good"
  | "Moderate"
  | "High"
  | "Excessive";

export const DEFAULT_CONFIG: WellbeingConfig = {
  viewBands: [
    { max: 30, label: "Excellent" },
    { max: 75, label: "Good" },
    { max: 150, label: "Moderate" },
    { max: 250, label: "High" },
    { max: Infinity, label: "Excessive" },
  ],
  referenceViewCeiling: 250,
  referenceWatchTimeMinutesCeiling: 180,
  referenceContinuousScrollCeiling: 45,
  weights: { views: 0.5, watchTime: 0.3, continuousScroll: 0.2 },
};

export function ratingForViewCount(
  totalViews: number,
  config: WellbeingConfig = DEFAULT_CONFIG
): RatingLabel {
  const band = config.viewBands.find((b) => totalViews <= b.max);
  return band?.label ?? "Excessive";
}

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

export type ScoreInput = {
  totalViews: number;
  totalWatchTimeSeconds: number;
  longestContinuousScrollSeconds: number;
};

export type ScoreResult = {
  score: number; // 0-100, higher is healthier
  rating: RatingLabel;
};

/**
 * Produces a 0-100 wellbeing score (100 = healthiest) from the day's
 * activity, plus the matching rating label. Each factor is normalized
 * against a configurable "reference ceiling" and then inverted and
 * weighted, so more scrolling always pulls the score down.
 */
export function computeWellbeingScore(
  input: ScoreInput,
  config: WellbeingConfig = DEFAULT_CONFIG
): ScoreResult {
  const viewsPenalty = clamp01(input.totalViews / config.referenceViewCeiling);
  const watchTimePenalty = clamp01(
    input.totalWatchTimeSeconds / 60 / config.referenceWatchTimeMinutesCeiling
  );
  const continuousPenalty = clamp01(
    input.longestContinuousScrollSeconds /
      60 /
      config.referenceContinuousScrollCeiling
  );

  const weightedPenalty =
    viewsPenalty * config.weights.views +
    watchTimePenalty * config.weights.watchTime +
    continuousPenalty * config.weights.continuousScroll;

  const score = Math.round(clamp01(1 - weightedPenalty) * 100);
  const rating = ratingForViewCount(input.totalViews, config);

  return { score, rating };
}

export function ratingColor(rating: RatingLabel): string {
  switch (rating) {
    case "Excellent":
      return "#4FD1A5";
    case "Good":
      return "#7CD6E8";
    case "Moderate":
      return "#E8A23D";
    case "High":
      return "#E8664F";
    case "Excessive":
      return "#E23B5C";
  }
}
