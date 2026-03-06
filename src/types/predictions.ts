import { z } from "zod";

/* ------------------------------------------------------------------ */
/*  Qualifying Prediction                                              */
/* ------------------------------------------------------------------ */

export const QualiPredictionSchema = z.object({
    predictedOrder: z
        .array(
            z.object({
                position: z.number().int().min(1),
                driverCode: z.string().min(2).max(4),
                driverNumber: z.number().int().min(1),
                predictedLapTime: z.number().positive().optional(),
                confidence: z.number().min(0).max(1),
                reasoning: z.string(),
            }),
        )
        .min(1),
    keyFactors: z.array(z.string()).min(1),
    weatherInfluence: z.string(),
    trackCharacteristics: z.string(),
    overallConfidence: z.number().min(0).max(1),
    caveats: z.array(z.string()),
});

export type QualiPrediction = z.infer<typeof QualiPredictionSchema>;

/* ------------------------------------------------------------------ */
/*  Prediction Retrospective                                           */
/* ------------------------------------------------------------------ */

export const PredictionRetrospectiveSchema = z.object({
    accuracyScore: z.number().min(0).max(1),
    correctPositions: z.number().int().min(0),
    totalPositions: z.number().int().min(1),
    positionErrors: z.array(
        z.object({
            driverCode: z.string(),
            predicted: z.number().int(),
            actual: z.number().int(),
            delta: z.number().int(),
        }),
    ),
    retrospectiveNotes: z.string(),
    lessonsLearned: z.array(z.string()),
});

export type PredictionRetrospective = z.infer<typeof PredictionRetrospectiveSchema>;

/* ------------------------------------------------------------------ */
/*  Ghost Lap Narrative                                                */
/* ------------------------------------------------------------------ */

export const GhostLapNarrativeSchema = z.object({
    headline: z.string(),
    overallDelta: z.string(),
    corners: z.array(
        z.object({
            section: z.string(),
            distanceRange: z.string(),
            deltaMs: z.number(),
            advantage: z.string(),
            narrative: z.string(),
        }),
    ),
    summary: z.string(),
    driverComparison: z.object({
        brakingAdvantage: z.string(),
        tractionAdvantage: z.string(),
        topSpeedAdvantage: z.string(),
    }),
});

export type GhostLapNarrative = z.infer<typeof GhostLapNarrativeSchema>;

/* ------------------------------------------------------------------ */
/*  Radio Sentiment                                                    */
/* ------------------------------------------------------------------ */

export const RadioSentimentSchema = z.object({
    driverCode: z.string(),
    overallSentiment: z.enum(["positive", "neutral", "analytical", "frustrated", "critical"]),
    confidenceScore: z.number().min(0).max(100),
    setupConfidence: z.number().min(0).max(100),
    keyComplaints: z.array(
        z.object({
            issue: z.string(),
            severity: z.enum(["low", "medium", "high"]),
            turnOrSector: z.string().optional(),
            engineeringCategory: z.enum([
                "aero",
                "suspension",
                "power_unit",
                "tyres",
                "brakes",
                "balance",
                "strategy",
                "other",
            ]),
        }),
    ),
    positiveSignals: z.array(z.string()),
    engineerTone: z.string(),
    summary: z.string(),
});

export type RadioSentiment = z.infer<typeof RadioSentimentSchema>;

/* ------------------------------------------------------------------ */
/*  Strategy Recommendation                                            */
/* ------------------------------------------------------------------ */

export const StrategyRecommendationSchema = z.object({
    driverCode: z.string(),
    currentStint: z.object({
        compound: z.string(),
        lapsCompleted: z.number().int(),
        degradationRate: z.number(),
        estimatedGripRemaining: z.number().min(0).max(1),
    }),
    optimalPitWindow: z.object({
        earliestLap: z.number().int(),
        latestLap: z.number().int(),
        idealLap: z.number().int(),
        reasoning: z.string(),
    }),
    strategyCall: z.enum(["undercut", "overcut", "stay_out", "pit_now"]),
    crossoverLap: z.number().int().optional(),
    recommendedCompound: z.string(),
    timeDelta: z.string(),
    narrative: z.string(),
    risks: z.array(z.string()),
});

export type StrategyRecommendation = z.infer<typeof StrategyRecommendationSchema>;

/* ------------------------------------------------------------------ */
/*  TruePace Assessment                                                */
/* ------------------------------------------------------------------ */

export const TruePaceAssessmentSchema = z.object({
    driverCode: z.string(),
    driverNumber: z.number().int(),
    truePaceRating: z.number().min(0).max(100),
    corneringStrength: z.number().min(0).max(100),
    straightLineStrength: z.number().min(0).max(100),
    sandbaggingProbability: z.number().min(0).max(1),
    indicators: z.array(
        z.object({
            type: z.enum([
                "high_corner_speed_low_top_speed",
                "early_braking",
                "low_throttle_application",
                "electrical_clipping",
                "fuel_load_heavy",
                "aero_mode_conservative",
            ]),
            confidence: z.number().min(0).max(1),
            evidence: z.string(),
        }),
    ),
    analysis: z.string(),
});

export type TruePaceAssessment = z.infer<typeof TruePaceAssessmentSchema>;
