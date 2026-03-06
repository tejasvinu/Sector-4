"use server";

import { generateObject } from "ai";

import { primaryModel, structuredGenerationConfig } from "@/lib/ai";
import connectToDatabase from "@/lib/mongodb";
import PredictionsMemory from "@/models/predictions_memory";
import RaceWeekend from "@/models/race_weekend";

import { PredictionRetrospectiveSchema } from "@/types/predictions";
import type { PredictionRetrospective } from "@/types/predictions";

/* ================================================================== */
/*  Prediction Evaluation Pipeline                                     */
/*                                                                     */
/*  After qualifying results are available, this action:               */
/*  1. Loads the stored prediction from predictions_memory             */
/*  2. Compares predicted vs actual order                              */
/*  3. Calls Gemini to generate retrospective notes                    */
/*  4. Saves accuracy score + notes back to MongoDB                    */
/*                                                                     */
/*  These retrospective notes are injected into future predictions     */
/*  as "memory" — allowing the AI to learn from its mistakes.          */
/* ================================================================== */

export interface EvaluatePredictionOptions {
    meetingKey: number;
    /** Actual qualifying results — array of driver codes in finishing order */
    actualOrder: string[];
}

export interface EvaluatePredictionResult {
    retrospective: PredictionRetrospective;
    predictionUpdated: boolean;
}

/**
 * Computes a simple accuracy score by counting exact position matches
 * and weighting near-misses.
 *
 * Scoring:
 * - Exact position match: 1.0 point
 * - Off by 1: 0.5 points
 * - Off by 2: 0.25 points
 * - Off by 3+: 0 points
 *
 * Final score = total points / total positions (0-1 range)
 */
function computeAccuracyScore(
    predicted: string[],
    actual: string[],
): { score: number; correctPositions: number } {
    const maxLen = Math.min(predicted.length, actual.length);
    let totalPoints = 0;
    let exactMatches = 0;

    for (let i = 0; i < maxLen; i++) {
        const predictedCode = predicted[i]?.toUpperCase();
        const actualCode = actual[i]?.toUpperCase();

        if (predictedCode === actualCode) {
            totalPoints += 1.0;
            exactMatches++;
        } else {
            // Check how far off the prediction was
            const actualIndex = actual.findIndex(
                (code) => code.toUpperCase() === predictedCode,
            );
            if (actualIndex !== -1) {
                const delta = Math.abs(actualIndex - i);
                if (delta === 1) totalPoints += 0.5;
                else if (delta === 2) totalPoints += 0.25;
            }
        }
    }

    return {
        score: maxLen > 0 ? totalPoints / maxLen : 0,
        correctPositions: exactMatches,
    };
}

/**
 * Builds the position error array for the retrospective.
 */
function computePositionErrors(
    predicted: string[],
    actual: string[],
): PredictionRetrospective["positionErrors"] {
    const errors: PredictionRetrospective["positionErrors"] = [];

    for (let i = 0; i < predicted.length; i++) {
        const predictedCode = predicted[i]?.toUpperCase();
        const actualIndex = actual.findIndex(
            (code) => code.toUpperCase() === predictedCode,
        );

        if (actualIndex === -1) {
            // Driver was predicted but not in actuals (didn't make Q3, etc.)
            errors.push({
                driverCode: predictedCode,
                predicted: i + 1,
                actual: -1,
                delta: -1,
            });
        } else if (actualIndex !== i) {
            errors.push({
                driverCode: predictedCode,
                predicted: i + 1,
                actual: actualIndex + 1,
                delta: actualIndex - i,
            });
        }
    }

    return errors;
}

export async function evaluatePrediction(
    options: EvaluatePredictionOptions,
): Promise<EvaluatePredictionResult> {
    await connectToDatabase();

    // 1. Load the race weekend
    const raceWeekend = await RaceWeekend.findOne({ meeting_key: options.meetingKey }).lean();
    if (!raceWeekend) {
        throw new Error(`No race weekend found for meeting_key=${options.meetingKey}`);
    }

    // 2. Load the stored prediction
    const predictionDoc = await PredictionsMemory.findOne({
        race_id: raceWeekend._id,
        session_type: "Qualifying",
    });

    if (!predictionDoc) {
        throw new Error("No prediction found for this race weekend's qualifying session");
    }

    const predicted = predictionDoc.predicted_order;
    const actual = options.actualOrder;

    // 3. Compute accuracy
    const { score, correctPositions } = computeAccuracyScore(predicted, actual);
    const positionErrors = computePositionErrors(predicted, actual);

    // 4. Generate retrospective notes via Gemini
    const retrospectivePrompt = buildRetrospectivePrompt({
        circuit: raceWeekend.circuit,
        year: raceWeekend.year,
        round: raceWeekend.round,
        predicted,
        actual,
        score,
        positionErrors,
    });

    const { object: aiRetrospective } = await generateObject({
        model: primaryModel,
        schema: PredictionRetrospectiveSchema,
        system: `You are the Sector 4 Prediction Evaluator. You analyze how your qualifying predictions compared to reality and produce honest, specific retrospective notes. These notes will be injected into your future predictions as "memory" to improve accuracy.

## RULES
- Be brutally honest about what you got wrong and why
- Identify specific biases (e.g., "over-weighted Red Bull's practice pace which was on high fuel")
- Note what you got right and why that worked
- Write lessons learned that are actionable for future predictions
- Reference specific drivers, teams, or track characteristics
- Don't make generic excuses — be technical and specific`,
        prompt: retrospectivePrompt,
        ...structuredGenerationConfig,
    });

    // 5. Update MongoDB with actual results and retrospective
    predictionDoc.actual_order = actual;
    predictionDoc.accuracy_score = score;
    predictionDoc.ai_retrospective_notes = aiRetrospective.retrospectiveNotes;
    await predictionDoc.save();

    // Merge computed data with AI-generated content
    const retrospective: PredictionRetrospective = {
        ...aiRetrospective,
        accuracyScore: score,
        correctPositions,
        totalPositions: Math.min(predicted.length, actual.length),
        positionErrors,
    };

    return {
        retrospective,
        predictionUpdated: true,
    };
}

/* ------------------------------------------------------------------ */
/*  Prompt Builder                                                     */
/* ------------------------------------------------------------------ */

function buildRetrospectivePrompt(ctx: {
    circuit: string;
    year: number;
    round: number;
    predicted: string[];
    actual: string[];
    score: number;
    positionErrors: PredictionRetrospective["positionErrors"];
}): string {
    const lines: string[] = [];

    lines.push(`## QUALIFYING PREDICTION RETROSPECTIVE: ${ctx.circuit} — Round ${ctx.round}, ${ctx.year}`);
    lines.push("");
    lines.push(`Accuracy Score: ${(ctx.score * 100).toFixed(1)}%`);
    lines.push("");
    lines.push("### Predicted Order vs Actual");
    lines.push("| Position | Predicted | Actual | Delta |");
    lines.push("|----------|-----------|--------|-------|");

    const maxLen = Math.max(ctx.predicted.length, ctx.actual.length);
    for (let i = 0; i < maxLen; i++) {
        const pred = ctx.predicted[i] ?? "—";
        const act = ctx.actual[i] ?? "—";
        const match = pred.toUpperCase() === act.toUpperCase() ? "✓" : "";
        lines.push(`| P${i + 1} | ${pred} | ${act} | ${match} |`);
    }

    lines.push("");

    if (ctx.positionErrors.length > 0) {
        lines.push("### Position Errors");
        lines.push("| Driver | Predicted P | Actual P | Delta |");
        lines.push("|--------|------------|----------|-------|");
        for (const err of ctx.positionErrors) {
            lines.push(
                `| ${err.driverCode} | P${err.predicted} | ${err.actual === -1 ? "DNQ" : `P${err.actual}`} | ${err.delta === -1 ? "N/A" : (err.delta > 0 ? `+${err.delta}` : String(err.delta))} |`,
            );
        }
        lines.push("");
    }

    lines.push("## INSTRUCTION");
    lines.push("Analyze the prediction errors above. Identify what you got wrong, why, and what lessons to carry forward. Return the result as a JSON object matching the PredictionRetrospective schema.");
    lines.push("");
    lines.push("For the retrospectiveNotes field, write a concise paragraph (3-5 sentences) that a future version of yourself would find useful. Focus on SPECIFIC, ACTIONABLE insights, not generic observations.");

    return lines.join("\n");
}
