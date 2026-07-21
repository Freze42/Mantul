/**
 * VO2Max Estimation from Running Performance
 * 
 * Uses the Jack Daniels VDOT formula — the gold standard for 
 * estimating VO2Max from running performance.
 * 
 * Also supports HR-based estimation when HR data is available.
 */

/**
 * Calculate VO2Max estimate using Jack Daniels VDOT formula.
 * Given a distance (km) and time (seconds), returns estimated VO2Max.
 * 
 * The formula:
 * 1. Calculate velocity in meters/minute
 * 2. Calculate VO2 for that velocity
 * 3. Calculate %VO2Max for the duration
 * 4. VO2Max = VO2 / %VO2Max
 */
export function calculateVO2MaxFromPerformance(
  distanceKm: number,
  durationSeconds: number
): number | null {
  if (!distanceKm || distanceKm <= 0 || !durationSeconds || durationSeconds <= 0) {
    return null;
  }

  // Minimum viable run: at least 400m and 2 minutes
  if (distanceKm < 0.4 || durationSeconds < 120) {
    return null;
  }

  const velocityMperMin = (distanceKm * 1000) / (durationSeconds / 60);
  const timeMinutes = durationSeconds / 60;

  // Jack Daniels formula for VO2 at given velocity
  // VO2 = 0.000104 * v² + 0.182258 * v - 4.60
  const vo2 = 0.000104 * Math.pow(velocityMperMin, 2) + 0.182258 * velocityMperMin - 4.60;

  if (vo2 <= 0) return null;

  // %VO2Max for the given duration
  // %VO2Max = 0.8 + 0.1894393 * e^(-0.012778 * t) + 0.2989558 * e^(-0.1932605 * t)
  const pctVO2Max =
    0.8 +
    0.1894393 * Math.exp(-0.012778 * timeMinutes) +
    0.2989558 * Math.exp(-0.1932605 * timeMinutes);

  if (pctVO2Max <= 0 || pctVO2Max > 1) return null;

  const vo2max = vo2 / pctVO2Max;

  // Sanity check: VO2Max for runners typically between 25-90
  if (vo2max < 20 || vo2max > 95) return null;

  return Math.round(vo2max * 10) / 10;
}

/**
 * Refine VO2Max estimate using HR data.
 * If average HR is available, we can adjust the estimate based on
 * the relationship between HR intensity and VO2Max percentage.
 * 
 * Assumes max HR ≈ 220 - age (default age 30 if unknown).
 * Uses the HR reserve method: %HRR ≈ %VO2Max
 */
export function refineVO2MaxWithHR(
  baseVO2Max: number,
  avgHR: number,
  maxHR?: number | null,
  age?: number | null
): number {
  if (!avgHR || avgHR <= 0) return baseVO2Max;

  // Estimate max HR if not provided
  const estimatedMaxHR = maxHR && maxHR > avgHR ? maxHR : 220 - (age || 30);
  const restingHR = 55; // assumed resting HR

  // Heart Rate Reserve method
  const hrr = estimatedMaxHR - restingHR;
  if (hrr <= 0) return baseVO2Max;

  const hrrPercent = (avgHR - restingHR) / hrr;
  
  // Clamp between 0.5 and 1.0
  const clampedPercent = Math.max(0.5, Math.min(1.0, hrrPercent));

  // If HR data suggests the effort was at a certain % of max,
  // we can refine the VO2Max estimate
  // The idea: if the runner was at X% HRR, the VO2 they sustained
  // should be roughly X% of their VO2Max
  
  // We use the performance-based VO2 (the VO2 they sustained during the run)
  // and divide by the HR-based intensity to get VO2Max
  
  // Performance VO2 = baseVO2Max * %VO2Max_from_performance
  // But we already have baseVO2Max from the JD formula,
  // so we blend the two estimates

  // HR-based VO2Max = sustained_VO2 / hrrPercent
  // sustained_VO2 ≈ baseVO2Max * avg_pace_intensity
  // For simplicity, we use a weighted blend

  const hrBasedVO2Max = baseVO2Max / clampedPercent;
  
  // Blend: 70% performance-based, 30% HR-refined (HR data can be noisy)
  const blended = baseVO2Max * 0.7 + hrBasedVO2Max * 0.3;

  // Sanity check
  if (blended < 20 || blended > 95) return baseVO2Max;

  return Math.round(blended * 10) / 10;
}

/**
 * Main function: Calculate VO2Max from run data.
 * Uses performance-based estimation as the primary method,
 * with HR-based refinement when HR data is available.
 */
export function estimateVO2MaxFromRun(params: {
  distanceKm: number;
  durationSeconds: number;
  avgHR?: number | null;
  maxHR?: number | null;
  age?: number | null;
}): { vo2max: number | null; method: string; confidence: "high" | "medium" | "low" } {
  const { distanceKm, durationSeconds, avgHR, maxHR, age } = params;

  const baseVO2Max = calculateVO2MaxFromPerformance(distanceKm, durationSeconds);

  if (!baseVO2Max) {
    return { vo2max: null, method: "", confidence: "low" };
  }

  // Determine confidence based on run characteristics
  let confidence: "high" | "medium" | "low" = "medium";
  const pacePerKm = durationSeconds / distanceKm;

  // Longer races/runs give more reliable estimates
  if (distanceKm >= 5 && distanceKm <= 42) {
    confidence = "high";
  } else if (distanceKm < 2 || distanceKm > 50) {
    confidence = "low";
  }

  // Very slow or very fast paces may not reflect true VO2Max
  if (pacePerKm > 420 || pacePerKm < 180) {
    confidence = "low";
  }

  // Refine with HR if available
  if (avgHR && avgHR > 80) {
    const refined = refineVO2MaxWithHR(baseVO2Max, avgHR, maxHR, age);
    return {
      vo2max: refined,
      method: avgHR ? "Auto-Sync (VDOT + HR)" : "Auto-Sync (VDOT)",
      confidence: avgHR ? "high" : confidence,
    };
  }

  return {
    vo2max: baseVO2Max,
    method: "Auto-Sync (VDOT)",
    confidence,
  };
}

/**
 * Get a human-readable description of the confidence level
 */
export function getConfidenceLabel(confidence: "high" | "medium" | "low"): {
  label: string;
  labelId: string;
  description: string;
  color: string;
} {
  switch (confidence) {
    case "high":
      return {
        label: "High",
        labelId: "Tinggi",
        description: "Estimasi akurat — lari ≥5K dengan data HR",
        color: "text-emerald-400",
      };
    case "medium":
      return {
        label: "Medium",
        labelId: "Sedang",
        description: "Estimasi cukup akurat — berdasarkan pace & jarak",
        color: "text-yellow-400",
      };
    case "low":
      return {
        label: "Low",
        labelId: "Rendah",
        description: "Estimasi kurang akurat — jarak terlalu pendek/panjang",
        color: "text-red-400",
      };
  }
}
