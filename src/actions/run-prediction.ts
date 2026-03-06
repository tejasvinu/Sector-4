"use server";

import { generateObject } from "ai";

import { primaryModel, liteModel, defaultGenerationConfig, narrativeGenerationConfig, structuredGenerationConfig } from "@/lib/ai";
import connectToDatabase from "@/lib/mongodb";
import RaceWeekend, { type IRaceWeekend, type IRaceWeekendSessionSummary, type ITeamRadioSummary, type ITeamRadioMessage } from "@/models/race_weekend";
import PredictionsMemory from "@/models/predictions_memory";
import TelemetryCache, { type IProcessedTelemetryPoint } from "@/models/telemetry_cache";

import {
    buildQualiPredictorSystemPrompt,
    buildQualiPredictorUserPrompt,
} from "@/lib/prompts/quali-predictor";
import {
    buildGhostLapNarratorSystemPrompt,
    buildGhostLapNarratorUserPrompt,
} from "@/lib/prompts/ghost-lap-narrator";
import {
    buildRadioSentimentSystemPrompt,
    buildRadioSentimentUserPrompt,
} from "@/lib/prompts/radio-sentiment";
import {
    buildStrategyAssistantSystemPrompt,
    buildStrategyAssistantUserPrompt,
} from "@/lib/prompts/strategy-assistant";
import { analyzeTruePace, formatTruePaceForAI } from "@/lib/analysis";

import {
    QualiPredictionSchema,
    GhostLapNarrativeSchema,
    RadioSentimentSchema,
    StrategyRecommendationSchema,
} from "@/types/predictions";

import type {
    QualiPrediction,
    GhostLapNarrative,
    RadioSentiment,
    StrategyRecommendation,
    TruePaceAssessment,
} from "@/types/predictions";

import type { GhostLapComparison, ProcessedTelemetryPoint } from "@/types/telemetry";

import { z } from "zod";

/* ================================================================== */
/*  1. QUALIFYING PREDICTOR                                            */
/* ================================================================== */

export interface RunQualiPredictionOptions {
    meetingKey: number;
}

export async function runQualiPrediction(
    options: RunQualiPredictionOptions,
): Promise<QualiPrediction> {
    await connectToDatabase();

    // 1. Load the race weekend from MongoDB
    const raceWeekend = await RaceWeekend.findOne({ meeting_key: options.meetingKey }).lean() as IRaceWeekend | null;
    if (!raceWeekend) {
        throw new Error(`No race weekend found for meeting_key=${options.meetingKey}`);
    }

    // 2. Load retrospective memory from previous predictions
    const previousPredictions = await PredictionsMemory.find({
        session_type: "Qualifying",
        ai_retrospective_notes: { $ne: "" },
    })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean();

    const memoryNotes = previousPredictions
        .map((p) => p.ai_retrospective_notes)
        .filter((n): n is string => Boolean(n));

    // 3. Extract practice session data
    const sessionSummaries = raceWeekend.session_summaries ?? [];
    const practiceSessions = sessionSummaries.filter(
        (s: { session_name: string }) => ["Practice 1", "Practice 2", "Practice 3"].includes(s.session_name),
    );

    const practiceSummaries = practiceSessions.map((s: IRaceWeekendSessionSummary) => ({
        sessionName: s.session_name,
        bestSectorSummaries: s.best_sector_summaries ?? [],
        stintSummaries: s.stint_summaries ?? [],
        weatherSummary: s.weather_summary ?? null,
    }));

    // 4. Get qualifying weather (latest session or weather summary)
    const qualiSession = (raceWeekend.session_summaries ?? []).find(
        (s: IRaceWeekendSessionSummary) => s.session_type === "Qualifying",
    );

    // 5. Build prompts
    const systemPrompt = buildQualiPredictorSystemPrompt();
    const userPrompt = buildQualiPredictorUserPrompt({
        circuit: raceWeekend.circuit,
        country: raceWeekend.context?.country ?? "Unknown",
        year: raceWeekend.year,
        round: raceWeekend.round,
        practiceSummaries,
        qualiWeather: qualiSession?.weather_summary ?? raceWeekend.weather_summary ?? null,
        memoryNotes,
        tyreCompounds: raceWeekend.context?.tyreCompounds ?? [],
    });

    // 6. Call Gemini
    const { object: prediction } = await generateObject({
        model: primaryModel,
        schema: QualiPredictionSchema,
        system: systemPrompt,
        prompt: userPrompt,
        ...defaultGenerationConfig,
    });

    // 7. Store prediction in MongoDB
    await PredictionsMemory.findOneAndUpdate(
        {
            race_id: raceWeekend._id,
            session_type: "Qualifying",
        },
        {
            race_id: raceWeekend._id,
            session_type: "Qualifying",
            predicted_order: prediction.predictedOrder.map((p) => p.driverCode),
        },
        { upsert: true, new: true },
    );

    return prediction;
}

/* ================================================================== */
/*  2. GHOST LAP NARRATOR                                              */
/* ================================================================== */

export interface RunGhostLapNarrativeOptions {
    meetingKey: number;
    sessionKey: number;
    primaryDriverNumber: number;
    secondaryDriverNumber: number;
    primaryDriverCode: string;
    secondaryDriverCode: string;
    primaryLapNumber: number;
    secondaryLapNumber: number;
}

export async function runGhostLapNarrative(
    options: RunGhostLapNarrativeOptions,
): Promise<GhostLapNarrative> {
    await connectToDatabase();

    const raceWeekend = await RaceWeekend.findOne({ meeting_key: options.meetingKey }).lean() as IRaceWeekend | null;

    // Load telemetry for both drivers
    const [primaryTelemetry, secondaryTelemetry] = await Promise.all([
        TelemetryCache.findOne({
            session_key: String(options.sessionKey),
            driver_number: options.primaryDriverNumber,
            lap_number: options.primaryLapNumber,
        }).lean(),
        TelemetryCache.findOne({
            session_key: String(options.sessionKey),
            driver_number: options.secondaryDriverNumber,
            lap_number: options.secondaryLapNumber,
        }).lean(),
    ]);

    if (!primaryTelemetry || !secondaryTelemetry) {
        throw new Error("Telemetry data not found for one or both drivers");
    }

    // Build ghost lap comparison from cached telemetry
    // Align by distance buckets
    const bucketSize = 100; // meters
    const primaryPoints = primaryTelemetry.processed_telemetry ?? [];
    const secondaryPoints = secondaryTelemetry.processed_telemetry ?? [];

    const maxDistance = Math.min(
        primaryPoints.length > 0 ? primaryPoints[primaryPoints.length - 1].distance ?? 0 : 0,
        secondaryPoints.length > 0 ? secondaryPoints[secondaryPoints.length - 1].distance ?? 0 : 0,
    );

    const comparison: GhostLapComparison = {
        primaryDriverNumber: options.primaryDriverNumber,
        secondaryDriverNumber: options.secondaryDriverNumber,
        primaryLapNumber: options.primaryLapNumber,
        secondaryLapNumber: options.secondaryLapNumber,
        bucketSizeMeters: bucketSize,
        maxComparableDistance: maxDistance,
        points: [],
    };

    // Build distance-aligned points
    for (let dist = 0; dist <= maxDistance; dist += bucketSize) {
        const primaryPoint = findClosestPoint(primaryPoints, dist);
        const secondaryPoint = findClosestPoint(secondaryPoints, dist);

        comparison.points.push({
            distance: dist,
            primaryElapsedSeconds: primaryPoint?.elapsed_seconds ?? null,
            secondaryElapsedSeconds: secondaryPoint?.elapsed_seconds ?? null,
            deltaSeconds:
                primaryPoint?.elapsed_seconds != null && secondaryPoint?.elapsed_seconds != null
                    ? primaryPoint.elapsed_seconds - secondaryPoint.elapsed_seconds
                    : null,
            primarySpeed: primaryPoint?.speed ?? null,
            secondarySpeed: secondaryPoint?.speed ?? null,
        });
    }

    // Find the session name
    const sessionSummary = (raceWeekend?.session_summaries ?? []).find(
        (s: IRaceWeekendSessionSummary) => s.session_key === options.sessionKey,
    );

    const systemPrompt = buildGhostLapNarratorSystemPrompt();
    const userPrompt = buildGhostLapNarratorUserPrompt({
        circuit: raceWeekend?.circuit ?? "Unknown",
        sessionName: sessionSummary?.session_name ?? "Unknown",
        primaryDriverCode: options.primaryDriverCode,
        secondaryDriverCode: options.secondaryDriverCode,
        primaryDriverNumber: options.primaryDriverNumber,
        secondaryDriverNumber: options.secondaryDriverNumber,
        comparison,
    });

    const { object: narrative } = await generateObject({
        model: primaryModel,
        schema: GhostLapNarrativeSchema,
        system: systemPrompt,
        prompt: userPrompt,
        ...narrativeGenerationConfig,
    });

    return narrative;
}

/* ================================================================== */
/*  3. RADIO SENTIMENT ANALYZER                                        */
/* ================================================================== */

export interface RunRadioSentimentOptions {
    meetingKey: number;
    sessionKey: number;
    driverNumber: number;
    driverCode: string;
    teamName: string;
}

export async function runRadioSentiment(
    options: RunRadioSentimentOptions,
): Promise<RadioSentiment> {
    await connectToDatabase();

    const raceWeekend = await RaceWeekend.findOne({ meeting_key: options.meetingKey }).lean() as IRaceWeekend | null;
    if (!raceWeekend) {
        throw new Error(`No race weekend found for meeting_key=${options.meetingKey}`);
    }

    const sessionSummary = (raceWeekend.session_summaries ?? []).find(
        (s: IRaceWeekendSessionSummary) => s.session_key === options.sessionKey,
    );

    if (!sessionSummary) {
        throw new Error(`Session ${options.sessionKey} not found in race weekend`);
    }

    // Find radio summary for this driver
    const radioSummary = (sessionSummary.team_radio_summaries ?? []).find(
        (r: ITeamRadioSummary) => r.driverNumber === options.driverNumber,
    );

    if (!radioSummary) {
        throw new Error(`No radio data for driver #${options.driverNumber}`);
    }

    // Get stint info for context
    const driverStints = (sessionSummary.stint_summaries ?? []).filter(
        (s: { driverNumber: number }) => s.driverNumber === options.driverNumber,
    );
    const currentStint = driverStints.length > 0 ? driverStints[driverStints.length - 1] : null;

    const systemPrompt = buildRadioSentimentSystemPrompt();
    const userPrompt = buildRadioSentimentUserPrompt({
        circuit: raceWeekend.circuit,
        sessionName: sessionSummary.session_name,
        driverCode: options.driverCode,
        driverNumber: options.driverNumber,
        teamName: options.teamName,
        radioSummary: {
            driverNumber: radioSummary.driverNumber,
            messageCount: radioSummary.messageCount,
            firstHeardAt: radioSummary.firstHeardAt?.toString() ?? null,
            lastHeardAt: radioSummary.lastHeardAt?.toString() ?? null,
            messages: radioSummary.messages.map((m: ITeamRadioMessage) => ({
                date: m.date?.toString() ?? "",
                driverNumber: m.driverNumber,
                recordingUrl: m.recordingUrl,
            })),
        },
        currentCompound: currentStint?.compound,
        currentStintLap: currentStint?.lapCount,
    });

    const { object: sentiment } = await generateObject({
        model: liteModel,
        schema: RadioSentimentSchema,
        system: systemPrompt,
        prompt: userPrompt,
        ...structuredGenerationConfig,
    });

    return sentiment;
}

/* ================================================================== */
/*  4. STRATEGY ASSISTANT                                              */
/* ================================================================== */

export interface RunStrategyOptions {
    meetingKey: number;
    sessionKey: number;
    targetDriverNumber: number;
    targetDriverCode: string;
    rivalDriverNumber: number;
    rivalDriverCode: string;
    pitLaneTimeLoss?: number;
    totalRaceLaps?: number;
    currentLap?: number;
}

export async function runStrategyAssistant(
    options: RunStrategyOptions,
): Promise<StrategyRecommendation> {
    await connectToDatabase();

    const raceWeekend = await RaceWeekend.findOne({ meeting_key: options.meetingKey }).lean() as IRaceWeekend | null;
    if (!raceWeekend) {
        throw new Error(`No race weekend found for meeting_key=${options.meetingKey}`);
    }

    const sessionSummary = (raceWeekend.session_summaries ?? []).find(
        (s: IRaceWeekendSessionSummary) => s.session_key === options.sessionKey,
    );

    if (!sessionSummary) {
        throw new Error(`Session ${options.sessionKey} not found in race weekend`);
    }

    const targetStints = (sessionSummary.stint_summaries ?? []).filter(
        (s: { driverNumber: number }) => s.driverNumber === options.targetDriverNumber,
    );
    const rivalStints = (sessionSummary.stint_summaries ?? []).filter(
        (s: { driverNumber: number }) => s.driverNumber === options.rivalDriverNumber,
    );

    const systemPrompt = buildStrategyAssistantSystemPrompt();
    const userPrompt = buildStrategyAssistantUserPrompt({
        circuit: raceWeekend.circuit,
        sessionName: sessionSummary.session_name,
        targetDriverCode: options.targetDriverCode,
        targetDriverNumber: options.targetDriverNumber,
        rivalDriverCode: options.rivalDriverCode,
        rivalDriverNumber: options.rivalDriverNumber,
        targetStints,
        rivalStints,
        pitLaneTimeLoss: options.pitLaneTimeLoss ?? 22.0,
        totalRaceLaps: options.totalRaceLaps ?? 57,
        currentLap: options.currentLap,
        availableCompounds: raceWeekend.context?.tyreCompounds ?? ["SOFT", "MEDIUM", "HARD"],
        trackTemp: sessionSummary.weather_summary?.avgTrackTemp ?? undefined,
    });

    const { object: recommendation } = await generateObject({
        model: primaryModel,
        schema: StrategyRecommendationSchema,
        system: systemPrompt,
        prompt: userPrompt,
        ...defaultGenerationConfig,
    });

    return recommendation;
}

/* ================================================================== */
/*  5. TRUEPACE ANALYSIS                                               */
/* ================================================================== */

export interface RunTruePaceOptions {
    meetingKey: number;
    sessionKey: number;
    /** Map of driver number → driver code */
    driverMap: Record<number, string>;
}

export async function runTruePaceAnalysis(
    options: RunTruePaceOptions,
): Promise<TruePaceAssessment[]> {
    await connectToDatabase();

    // Load all telemetry for this session
    const telemetryDocs = await TelemetryCache.find({
        session_key: String(options.sessionKey),
        driver_number: { $in: Object.keys(options.driverMap).map(Number) },
    }).lean();

    // Group telemetry by driver, using their fastest lap
    const driverBestTelemetry = new Map<number, typeof telemetryDocs[0]>();

    for (const doc of telemetryDocs) {
        const existing = driverBestTelemetry.get(doc.driver_number);
        if (
            !existing ||
            (doc.lap_duration_seconds && existing.lap_duration_seconds &&
                doc.lap_duration_seconds < existing.lap_duration_seconds)
        ) {
            driverBestTelemetry.set(doc.driver_number, doc);
        }
    }

    // Build driver inputs
    const driverInputs = Array.from(driverBestTelemetry.entries()).map(([driverNumber, doc]) => ({
        driverNumber,
        driverCode: options.driverMap[driverNumber] ?? `D${driverNumber}`,
        telemetry: (doc.processed_telemetry ?? []).map((p: IProcessedTelemetryPoint) => ({
            date: p.date?.toString() ?? "",
            elapsed_seconds: p.elapsed_seconds ?? 0,
            distance: p.distance ?? 0,
            speed: p.speed ?? null,
            gear: p.gear ?? null,
            throttle: p.throttle ?? null,
            brake: p.brake ?? null,
            rpm: p.rpm ?? null,
            drs: p.drs ?? null,
        })) as ProcessedTelemetryPoint[],
    }));

    // Run the TruePace algorithm
    const assessments = analyzeTruePace(driverInputs);

    if (assessments.length === 0) {
        return [];
    }

    // Enrich with AI analysis
    const truePacePrompt = formatTruePaceForAI(assessments);

    const { object: enrichedAssessments } = await generateObject({
        model: liteModel,
        schema: z.object({
            assessments: z.array(
                z.object({
                    driverCode: z.string(),
                    analysis: z.string(),
                }),
            ),
        }),
        system: `You are the Sector 4 TruePace Analyst. For each driver assessment below, write a concise 2-3 sentence analysis summarizing what their performance data suggests about their real pace. Be specific about whether you think they're sandbagging, running conservatively, or showing genuine pace. Reference the specific indicators provided.`,
        prompt: truePacePrompt,
        ...structuredGenerationConfig,
    });

    // Merge AI analysis back into assessments
    for (const enriched of enrichedAssessments.assessments) {
        const assessment = assessments.find((a) => a.driverCode === enriched.driverCode);
        if (assessment) {
            assessment.analysis = enriched.analysis;
        }
    }

    return assessments;
}

/* ================================================================== */
/*  Utility                                                            */
/* ================================================================== */

interface TelemetryPointLike {
    distance?: number | null;
    elapsed_seconds?: number | null;
    speed?: number | null;
}

function findClosestPoint<T extends TelemetryPointLike>(
    points: T[],
    targetDistance: number,
): T | null {
    if (points.length === 0) return null;

    let closest = points[0];
    let closestDiff = Math.abs((closest.distance ?? 0) - targetDistance);

    for (let i = 1; i < points.length; i++) {
        const diff = Math.abs((points[i].distance ?? 0) - targetDistance);
        if (diff < closestDiff) {
            closest = points[i];
            closestDiff = diff;
        }
        // Points are sorted by distance, so once we start getting further, stop
        if (diff > closestDiff) break;
    }

    return closest;
}
