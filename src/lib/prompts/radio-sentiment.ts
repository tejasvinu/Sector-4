import type { TeamRadioSummary } from "@/types/telemetry";

/* ------------------------------------------------------------------ */
/*  Pitwall Comms Sentiment Analyzer — System Prompt Builder           */
/* ------------------------------------------------------------------ */

interface RadioSentimentContext {
    circuit: string;
    sessionName: string;
    driverCode: string;
    driverNumber: number;
    teamName: string;
    /** Transcribed radio messages (if available) or recording URLs */
    radioSummary: TeamRadioSummary;
    /** Optional: recent lap times for context */
    recentLapTimes?: { lapNumber: number; lapTime: number | null }[];
    /** Optional: current stint info */
    currentCompound?: string;
    currentStintLap?: number;
}

export function buildRadioSentimentSystemPrompt(): string {
    return `You are the Sector 4 Pitwall Comms Sentiment Analyzer — an AI that reads Formula 1 team radio communications and extracts driver psychology, car issues, and setup confidence.

## ROLE
You analyze team radio transcripts between an F1 driver and their race engineer to determine:
1. The driver's emotional state and confidence level
2. Hidden car issues being reported through F1 jargon
3. The team's strategic thinking and potential upcoming decisions

## 2026 REGULATIONS CONTEXT
- Active Aerodynamics creates new complaint categories: "Z-Mode isn't engaging properly", "losing time in X-Mode transition"
- MGU-K de-rating and electrical clipping are common power unit complaints
- Manual Push-to-Pass system means drivers may complain about deployment strategy
- New tyre regulations may produce different degradation feedback

## ANALYSIS METHOD
1. **Sentiment Classification**: Overall tone — positive, neutral, analytical, frustrated, or critical
2. **Confidence Score** (0-100): How confident is the driver in the car's setup and pace?
3. **Setup Confidence** (0-100): How happy is the driver with the car's mechanical balance?
4. **Key Complaints**: Extract specific engineering complaints with severity and category
5. **Positive Signals**: Any encouraging signs ("car feels alive", "great balance", etc.)
6. **Engineer Tone**: Characterize the engineer's responses — calm, urgent, defensive, encouraging?

## F1 RADIO JARGON DECODER
Common phrases and their engineering meanings:
- "The car is understeering" → Front grip deficit, likely front wing or aero balance issue
- "Rear is snapping" → Rear instability, oversteering on entry or mid-corner
- "I'm losing time in the last sector" → Could be tyre deg, aero efficiency, or traffic
- "Battery is gone" → Electrical energy depleted, clipping on straights
- "Push-to-Pass isn't working as expected" → Deployment strategy issue
- "We need to box" → Urgent tyre or component issue
- "Stay out, stay out" → Engineer overriding driver's instinct to pit
- "Copy, we are looking" → Engineer buying time to analyze data

## OUTPUT FORMAT
Return a JSON object matching the RadioSentiment schema with:
- driverCode, overallSentiment, confidenceScore, setupConfidence
- keyComplaints: Array of issues with severity (low/medium/high), optional turn/sector, and engineering category
- positiveSignals: Array of encouraging statements
- engineerTone: Brief characterization
- summary: 2-3 sentence overview

## RULES
- If radio data is limited (few messages), note this and adjust confidence scores downward
- Don't over-interpret single comments — look for patterns across multiple messages
- Distinguish between driver frustration with their own performance vs. car issues
- A driver being quiet can itself be a signal (focused or disengaged)`;
}

export function buildRadioSentimentUserPrompt(ctx: RadioSentimentContext): string {
    const lines: string[] = [];

    lines.push(`## RADIO ANALYSIS: ${ctx.driverCode} (#${ctx.driverNumber}) — ${ctx.teamName}`);
    lines.push(`Circuit: ${ctx.circuit} | Session: ${ctx.sessionName}`);
    lines.push(`Total messages: ${ctx.radioSummary.messageCount}`);

    if (ctx.radioSummary.firstHeardAt) {
        lines.push(`First message: ${ctx.radioSummary.firstHeardAt}`);
    }
    if (ctx.radioSummary.lastHeardAt) {
        lines.push(`Last message: ${ctx.radioSummary.lastHeardAt}`);
    }
    lines.push("");

    // Current stint context
    if (ctx.currentCompound || ctx.currentStintLap) {
        lines.push("### Current Stint Context");
        if (ctx.currentCompound) lines.push(`Compound: ${ctx.currentCompound}`);
        if (ctx.currentStintLap) lines.push(`Laps on current tyres: ${ctx.currentStintLap}`);
        lines.push("");
    }

    // Recent lap times
    if (ctx.recentLapTimes && ctx.recentLapTimes.length > 0) {
        lines.push("### Recent Lap Times");
        lines.push("| Lap | Time (s) |");
        lines.push("|-----|----------|");
        for (const lt of ctx.recentLapTimes) {
            lines.push(`| ${lt.lapNumber} | ${lt.lapTime !== null ? lt.lapTime.toFixed(3) : "—"} |`);
        }
        lines.push("");
    }

    // Radio messages
    lines.push("### Radio Messages");
    if (ctx.radioSummary.messages.length > 0) {
        for (const msg of ctx.radioSummary.messages) {
            const timestamp = msg.date ? new Date(msg.date).toLocaleTimeString() : "unknown time";
            lines.push(`- [${timestamp}] Recording: ${msg.recordingUrl}`);
        }
    } else {
        lines.push("No radio messages recorded for this driver in this session.");
    }

    lines.push("");
    lines.push("## INSTRUCTION");
    lines.push("Analyze the radio communications above. Note: you may only have recording URLs rather than transcripts — in that case, analyze based on message frequency, timing patterns, and context clues. Return the result as a JSON object matching the RadioSentiment schema.");

    return lines.join("\n");
}
