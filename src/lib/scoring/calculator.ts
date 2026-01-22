/**
 * Clout Cup Scoring Calculator
 * Calculates weekly performance scores based on Ethos activity
 */

// Scoring rules
export const SCORING_RULES = {
  VOUCH_RECEIVED: 5,
  POSITIVE_REVIEW: 3,
  NEUTRAL_REVIEW: 0,
  NEGATIVE_REVIEW: -10,
} as const;

export interface PlayerActivity {
  vouchesReceived: number;
  reviewsReceived: {
    positive: number;
    neutral: number;
    negative: number;
  };
}

export interface WeeklyScore {
  total: number;
  breakdown: {
    vouches: number;
    positiveReviews: number;
    neutralReviews: number;
    negativeReviews: number;
  };
}

/**
 * Calculate weekly score for a player based on their activity
 */
export function calculateWeeklyScore(activity: PlayerActivity): WeeklyScore {
  const vouchPoints = activity.vouchesReceived * SCORING_RULES.VOUCH_RECEIVED;
  const positivePoints = activity.reviewsReceived.positive * SCORING_RULES.POSITIVE_REVIEW;
  const neutralPoints = activity.reviewsReceived.neutral * SCORING_RULES.NEUTRAL_REVIEW;
  const negativePoints = activity.reviewsReceived.negative * SCORING_RULES.NEGATIVE_REVIEW;

  const total = vouchPoints + positivePoints + neutralPoints + negativePoints;

  return {
    total,
    breakdown: {
      vouches: vouchPoints,
      positiveReviews: positivePoints,
      neutralReviews: neutralPoints,
      negativeReviews: negativePoints,
    },
  };
}

/**
 * Calculate score delta between two snapshots
 * Used to determine weekly change in activity
 */
export function calculateScoreDelta(
  current: PlayerActivity,
  previous: PlayerActivity
): WeeklyScore {
  const delta: PlayerActivity = {
    vouchesReceived: current.vouchesReceived - previous.vouchesReceived,
    reviewsReceived: {
      positive: current.reviewsReceived.positive - previous.reviewsReceived.positive,
      neutral: current.reviewsReceived.neutral - previous.reviewsReceived.neutral,
      negative: current.reviewsReceived.negative - previous.reviewsReceived.negative,
    },
  };

  return calculateWeeklyScore(delta);
}

/**
 * Format score with sign for display
 */
export function formatScore(score: number): string {
  if (score > 0) return `+${score}`;
  return score.toString();
}

/**
 * Get score color based on value
 */
export function getScoreColor(score: number): string {
  if (score > 0) return '#127F31'; // success green
  if (score < 0) return '#B72B38'; // danger red
  return '#C9A227'; // warning gold for neutral
}
