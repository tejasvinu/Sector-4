import "server-only";

import type { ProcessedTelemetryPoint } from "@/types/telemetry";
import type { TruePaceAssessment } from "@/types/predictions";

/* ------------------------------------------------------------------ */
/*  TruePace Analysis — Cornering vs Straight-Line Speed               */
/* ------------------------------------------------------------------ */

/**
 * Speed classification thresholds (km/h).
 *
 * The algorithm classifies each telemetry sample into a "zone":
 * - **Cornering**: speed below `corneringCeiling` — dominated by mechanical grip / downforce
 * - **Straight**: speed above `straightFloor` — dominated by engine mode / aero drag
 * - **Transition**: in between — not used for pure comparisons
 */
const ZONES = {
    corneringCeiling: 160, // km/h — roughly a medium-speed corner
    straightFloor: 260, // km/h — on a straight, well above cornering speeds
    /** Minimum usable samples per zone to produce a rating */
    minSamples: 15,
} as const;

interface DriverTelemetryInput {
    driverNumber: number;
    driverCode: string;
    /** All downsampled telemetry points for the driver's fastest lap(s) */
    telemetry: ProcessedTelemetryPoint[];
}

interface SpeedProfile {
    driverNumber: number;
    driverCode: string;
    /** Average speed in cornering zones (km/h) */
    avgCorneringSpeed: number;
    /** Average speed on straights (km/h) */
    avgStraightSpeed: number;
    /** Max speed achieved (speed trap proxy) */
    topSpeed: number;
    /** Percentile rank (0-1) of cornering speed among all drivers */
    corneringRank: number;
    /** Percentile rank (0-1) of straight-line speed among all drivers */
    straightRank: number;
    /** Ratio: cornering dominance vs straight-line dominance */
    cornerToStraightRatio: number;
    /** Number of cornering samples used */
    corneringSamples: number;
    /** Number of straight samples used */
    straightSamples: number;
    /** Average braking point distance (earlier = higher braking value) */
    avgBrakingIntensity: number;
    /** Average throttle application percentage in cornering zones */
    avgCorneringThrottle: number;
}

/**
 * Extracts speed profile for a single driver from telemetry data.
 */
function extractSpeedProfile(input: DriverTelemetryInput): SpeedProfile | null {
    const { driverNumber, driverCode, telemetry } = input;

    const corneringSpeeds: number[] = [];
    const straightSpeeds: number[] = [];
    const brakingValues: number[] = [];
    const corneringThrottles: number[] = [];
    let topSpeed = 0;

    for (const point of telemetry) {
        if (point.speed === null) continue;

        if (point.speed > topSpeed) topSpeed = point.speed;

        if (point.speed <= ZONES.corneringCeiling) {
            corneringSpeeds.push(point.speed);
            if (point.brake !== null) brakingValues.push(point.brake);
            if (point.throttle !== null) corneringThrottles.push(point.throttle);
        } else if (point.speed >= ZONES.straightFloor) {
            straightSpeeds.push(point.speed);
        }
    }

    if (corneringSpeeds.length < ZONES.minSamples || straightSpeeds.length < ZONES.minSamples) {
        return null;
    }

    const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;

    const avgCorneringSpeed = avg(corneringSpeeds);
    const avgStraightSpeed = avg(straightSpeeds);

    return {
        driverNumber,
        driverCode,
        avgCorneringSpeed,
        avgStraightSpeed,
        topSpeed,
        corneringRank: 0, // filled later in comparative analysis
        straightRank: 0, // filled later
        cornerToStraightRatio: avgCorneringSpeed / avgStraightSpeed,
        corneringSamples: corneringSpeeds.length,
        straightSamples: straightSpeeds.length,
        avgBrakingIntensity: brakingValues.length > 0 ? avg(brakingValues) : 0,
        avgCorneringThrottle: corneringThrottles.length > 0 ? avg(corneringThrottles) : 0,
    };
}

/**
 * Ranks drivers along a single metric. Returns a map of driverNumber -> rank (0-1).
 */
function rankDrivers(
    profiles: SpeedProfile[],
    getValue: (p: SpeedProfile) => number,
): Map<number, number> {
    const sorted = [...profiles].sort((a, b) => getValue(a) - getValue(b));
    const ranks = new Map<number, number>();

    for (let i = 0; i < sorted.length; i++) {
        ranks.set(sorted[i].driverNumber, (i + 1) / sorted.length);
    }

    return ranks;
}

/**
 * Detects sandbagging indicators from a driver's speed profile
 * relative to the field average.
 */
function detectSandbaggingIndicators(
    profile: SpeedProfile,
    fieldAvgCorneringSpeed: number,
    fieldAvgStraightSpeed: number,
    fieldAvgTopSpeed: number,
): TruePaceAssessment["indicators"] {
    const indicators: TruePaceAssessment["indicators"] = [];

    // Indicator 1: High corner speed, low top speed
    // If cornering rank is much higher than straight rank, they might be hiding pace
    const rankDelta = profile.corneringRank - profile.straightRank;
    if (rankDelta > 0.3) {
        indicators.push({
            type: "high_corner_speed_low_top_speed",
            confidence: Math.min(rankDelta / 0.6, 1.0),
            evidence: `Cornering percentile: ${(profile.corneringRank * 100).toFixed(0)}th, Straight percentile: ${(profile.straightRank * 100).toFixed(0)}th — ${(rankDelta * 100).toFixed(0)} percentile gap suggests hidden straight-line potential`,
        });
    }

    // Indicator 2: Early braking (high braking intensity relative to field)
    if (profile.avgBrakingIntensity > 30) {
        indicators.push({
            type: "early_braking",
            confidence: Math.min(profile.avgBrakingIntensity / 80, 1.0),
            evidence: `Average braking intensity ${profile.avgBrakingIntensity.toFixed(1)}% in cornering zones — possible conservative braking approach`,
        });
    }

    // Indicator 3: Low throttle application in corners (saving tyres or fuel)
    if (profile.avgCorneringThrottle < 25 && profile.avgCorneringSpeed > fieldAvgCorneringSpeed * 0.95) {
        indicators.push({
            type: "low_throttle_application",
            confidence: 0.5 + (25 - profile.avgCorneringThrottle) / 50,
            evidence: `Cornering throttle ${profile.avgCorneringThrottle.toFixed(1)}% with competitive corner speed — possibly managing energy or tyres`,
        });
    }

    // Indicator 4: Electrical clipping — speed plateau below top-speed peers
    if (profile.topSpeed < fieldAvgTopSpeed * 0.97 && profile.avgCorneringSpeed > fieldAvgCorneringSpeed) {
        indicators.push({
            type: "electrical_clipping",
            confidence: Math.min((fieldAvgTopSpeed - profile.topSpeed) / (fieldAvgTopSpeed * 0.05), 1.0),
            evidence: `Top speed ${profile.topSpeed.toFixed(0)} km/h vs field avg ${fieldAvgTopSpeed.toFixed(0)} km/h — ${(fieldAvgTopSpeed - profile.topSpeed).toFixed(0)} km/h deficit despite strong cornering`,
        });
    }

    // Indicator 5: Possible heavy fuel load
    if (
        profile.avgCorneringSpeed > fieldAvgCorneringSpeed * 1.01 &&
        profile.avgStraightSpeed < fieldAvgStraightSpeed * 0.98
    ) {
        indicators.push({
            type: "fuel_load_heavy",
            confidence: 0.4,
            evidence: `Good mechanical grip but ${((1 - profile.avgStraightSpeed / fieldAvgStraightSpeed) * 100).toFixed(1)}% below field avg on straights — consistent with heavy fuel loads`,
        });
    }

    // Indicator 6: Conservative aero mode
    if (
        profile.cornerToStraightRatio > 0.62 && // Higher ratio = more cornering-biased
        profile.straightRank < 0.35
    ) {
        indicators.push({
            type: "aero_mode_conservative",
            confidence: 0.5,
            evidence: `Corner-to-straight speed ratio ${profile.cornerToStraightRatio.toFixed(3)} — possibly running higher downforce / conservative X-Mode deployment`,
        });
    }

    return indicators;
}

/**
 * Runs TruePace analysis across all provided drivers.
 *
 * Returns raw `TruePaceAssessment` objects WITHOUT the `analysis` field
 * populated — that field is intended to be filled by the Gemini AI
 * with a natural-language summary based on the numeric indicators.
 *
 * @param drivers - Array of driver telemetry inputs
 * @returns Array of TruePace assessments ready for AI enrichment
 */
export function analyzeTruePace(drivers: DriverTelemetryInput[]): TruePaceAssessment[] {
    // Step 1: Extract speed profiles
    const profiles = drivers
        .map(extractSpeedProfile)
        .filter((p): p is SpeedProfile => p !== null);

    if (profiles.length < 3) {
        return []; // Need minimum field size for meaningful comparison
    }

    // Step 2: Rank drivers
    const corneringRanks = rankDrivers(profiles, (p) => p.avgCorneringSpeed);
    const straightRanks = rankDrivers(profiles, (p) => p.avgStraightSpeed);

    for (const profile of profiles) {
        profile.corneringRank = corneringRanks.get(profile.driverNumber) ?? 0;
        profile.straightRank = straightRanks.get(profile.driverNumber) ?? 0;
    }

    // Step 3: Compute field averages
    const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
    const fieldAvgCorneringSpeed = avg(profiles.map((p) => p.avgCorneringSpeed));
    const fieldAvgStraightSpeed = avg(profiles.map((p) => p.avgStraightSpeed));
    const fieldAvgTopSpeed = avg(profiles.map((p) => p.topSpeed));

    // Step 4: Generate assessments
    return profiles.map((profile) => {
        const indicators = detectSandbaggingIndicators(
            profile,
            fieldAvgCorneringSpeed,
            fieldAvgStraightSpeed,
            fieldAvgTopSpeed,
        );

        // Compute sandbagging probability from indicators
        const sandbaggingProbability =
            indicators.length > 0
                ? Math.min(
                    indicators.reduce((sum, ind) => sum + ind.confidence, 0) / indicators.length,
                    1.0,
                )
                : 0;

        // TruePace rating: weighted average of speed ranks
        const truePaceRating = Math.round(
            (profile.corneringRank * 0.55 + profile.straightRank * 0.45) * 100,
        );

        return {
            driverCode: profile.driverCode,
            driverNumber: profile.driverNumber,
            truePaceRating,
            corneringStrength: Math.round(profile.corneringRank * 100),
            straightLineStrength: Math.round(profile.straightRank * 100),
            sandbaggingProbability: Math.round(sandbaggingProbability * 100) / 100,
            indicators,
            analysis: "", // To be filled by AI
        };
    });
}

/**
 * Formats TruePace assessments into a prompt-friendly string
 * for Gemini to produce natural-language analysis.
 */
export function formatTruePaceForAI(assessments: TruePaceAssessment[]): string {
    const lines: string[] = [];

    lines.push("## TRUEPACE SANDBAGGING ANALYSIS");
    lines.push("");
    lines.push("Below are quantitative TruePace assessments for each driver. For each, write a 2-3 sentence analysis in the `analysis` field explaining what the numbers suggest about their real pace.");
    lines.push("");

    for (const a of assessments) {
        lines.push(`### ${a.driverCode} (#${a.driverNumber})`);
        lines.push(`- TruePace Rating: ${a.truePaceRating}/100`);
        lines.push(`- Cornering Strength: ${a.corneringStrength}/100`);
        lines.push(`- Straight-Line Strength: ${a.straightLineStrength}/100`);
        lines.push(`- Sandbagging Probability: ${(a.sandbaggingProbability * 100).toFixed(0)}%`);

        if (a.indicators.length > 0) {
            lines.push("- Indicators:");
            for (const ind of a.indicators) {
                lines.push(`  - [${ind.type}] (confidence: ${(ind.confidence * 100).toFixed(0)}%) ${ind.evidence}`);
            }
        } else {
            lines.push("- No sandbagging indicators detected");
        }
        lines.push("");
    }

    return lines.join("\n");
}
