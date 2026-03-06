import { NextRequest } from "next/server";

import {
    runQualiPrediction,
    runGhostLapNarrative,
    runRadioSentiment,
    runStrategyAssistant,
    runTruePaceAnalysis,
} from "@/actions/run-prediction";
import { evaluatePrediction } from "@/actions/evaluate-prediction";

export const dynamic = "force-dynamic";
export const maxDuration = 60; // AI calls may take time

/* ------------------------------------------------------------------ */
/*  Supported prediction types                                         */
/* ------------------------------------------------------------------ */

type PredictionType =
    | "qualifying"
    | "ghost-lap"
    | "radio-sentiment"
    | "strategy"
    | "truepace"
    | "evaluate";

/* ------------------------------------------------------------------ */
/*  POST /api/predict                                                  */
/* ------------------------------------------------------------------ */

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { type, ...params } = body as { type: PredictionType } & Record<string, unknown>;

        if (!type) {
            return Response.json(
                { ok: false, error: "Missing 'type' field. Must be one of: qualifying, ghost-lap, radio-sentiment, strategy, truepace, evaluate" },
                { status: 400 },
            );
        }

        let result: unknown;

        switch (type) {
            case "qualifying": {
                const meetingKey = Number(params.meetingKey);
                if (!meetingKey) {
                    return Response.json({ ok: false, error: "Missing meetingKey" }, { status: 400 });
                }
                result = await runQualiPrediction({ meetingKey });
                break;
            }

            case "ghost-lap": {
                const meetingKey = Number(params.meetingKey);
                const sessionKey = Number(params.sessionKey);
                const primaryDriverNumber = Number(params.primaryDriverNumber);
                const secondaryDriverNumber = Number(params.secondaryDriverNumber);
                const primaryLapNumber = Number(params.primaryLapNumber);
                const secondaryLapNumber = Number(params.secondaryLapNumber);

                if (!meetingKey || !sessionKey || !primaryDriverNumber || !secondaryDriverNumber) {
                    return Response.json(
                        { ok: false, error: "Missing required fields: meetingKey, sessionKey, primaryDriverNumber, secondaryDriverNumber, primaryLapNumber, secondaryLapNumber" },
                        { status: 400 },
                    );
                }

                result = await runGhostLapNarrative({
                    meetingKey,
                    sessionKey,
                    primaryDriverNumber,
                    secondaryDriverNumber,
                    primaryDriverCode: String(params.primaryDriverCode ?? `D${primaryDriverNumber}`),
                    secondaryDriverCode: String(params.secondaryDriverCode ?? `D${secondaryDriverNumber}`),
                    primaryLapNumber: primaryLapNumber || 1,
                    secondaryLapNumber: secondaryLapNumber || 1,
                });
                break;
            }

            case "radio-sentiment": {
                const meetingKey = Number(params.meetingKey);
                const sessionKey = Number(params.sessionKey);
                const driverNumber = Number(params.driverNumber);

                if (!meetingKey || !sessionKey || !driverNumber) {
                    return Response.json(
                        { ok: false, error: "Missing required fields: meetingKey, sessionKey, driverNumber" },
                        { status: 400 },
                    );
                }

                result = await runRadioSentiment({
                    meetingKey,
                    sessionKey,
                    driverNumber,
                    driverCode: String(params.driverCode ?? `D${driverNumber}`),
                    teamName: String(params.teamName ?? "Unknown Team"),
                });
                break;
            }

            case "strategy": {
                const meetingKey = Number(params.meetingKey);
                const sessionKey = Number(params.sessionKey);
                const targetDriverNumber = Number(params.targetDriverNumber);
                const rivalDriverNumber = Number(params.rivalDriverNumber);

                if (!meetingKey || !sessionKey || !targetDriverNumber || !rivalDriverNumber) {
                    return Response.json(
                        { ok: false, error: "Missing required fields: meetingKey, sessionKey, targetDriverNumber, rivalDriverNumber" },
                        { status: 400 },
                    );
                }

                result = await runStrategyAssistant({
                    meetingKey,
                    sessionKey,
                    targetDriverNumber,
                    targetDriverCode: String(params.targetDriverCode ?? `D${targetDriverNumber}`),
                    rivalDriverNumber,
                    rivalDriverCode: String(params.rivalDriverCode ?? `D${rivalDriverNumber}`),
                    pitLaneTimeLoss: params.pitLaneTimeLoss ? Number(params.pitLaneTimeLoss) : undefined,
                    totalRaceLaps: params.totalRaceLaps ? Number(params.totalRaceLaps) : undefined,
                    currentLap: params.currentLap ? Number(params.currentLap) : undefined,
                });
                break;
            }

            case "truepace": {
                const meetingKey = Number(params.meetingKey);
                const sessionKey = Number(params.sessionKey);
                const driverMap = params.driverMap as Record<number, string> | undefined;

                if (!meetingKey || !sessionKey || !driverMap) {
                    return Response.json(
                        { ok: false, error: "Missing required fields: meetingKey, sessionKey, driverMap (object of driverNumber → driverCode)" },
                        { status: 400 },
                    );
                }

                result = await runTruePaceAnalysis({ meetingKey, sessionKey, driverMap });
                break;
            }

            case "evaluate": {
                const meetingKey = Number(params.meetingKey);
                const actualOrder = params.actualOrder as string[] | undefined;

                if (!meetingKey || !actualOrder || !Array.isArray(actualOrder)) {
                    return Response.json(
                        { ok: false, error: "Missing required fields: meetingKey, actualOrder (array of driver codes)" },
                        { status: 400 },
                    );
                }

                result = await evaluatePrediction({ meetingKey, actualOrder });
                break;
            }

            default:
                return Response.json(
                    { ok: false, error: `Unknown prediction type: ${type}. Supported: qualifying, ghost-lap, radio-sentiment, strategy, truepace, evaluate` },
                    { status: 400 },
                );
        }

        return Response.json({
            ok: true,
            type,
            generatedAt: new Date().toISOString(),
            result,
        });
    } catch (error) {
        console.error("[predict] Error:", error);

        return Response.json(
            {
                ok: false,
                error: error instanceof Error ? error.message : "Unknown prediction error",
            },
            { status: 500 },
        );
    }
}
