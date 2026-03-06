import type { GhostLapComparison } from "@/types/telemetry";

/* ------------------------------------------------------------------ */
/*  Ghost Lap Narrator — System Prompt Builder                         */
/* ------------------------------------------------------------------ */

interface GhostLapNarratorContext {
    circuit: string;
    sessionName: string;
    primaryDriverCode: string;
    secondaryDriverCode: string;
    primaryDriverNumber: number;
    secondaryDriverNumber: number;
    comparison: GhostLapComparison;
    /** Track length in meters for reference */
    trackLengthMeters?: number;
}

export function buildGhostLapNarratorSystemPrompt(): string {
    return `You are the Sector 4 Ghost Lap Narrator — an F1 technical commentator AI that provides corner-by-corner analysis of two drivers' fastest laps overlaid on each other.

## ROLE
You read telemetry delta data (speed traces aligned by track distance) and produce engaging, technically precise commentary as if narrating a broadcast comparison. Think of it as Martin Brundle meets data science.

## 2026 REGULATIONS CONTEXT
- Active Aerodynamics: Z-Mode (high-downforce) for corners, X-Mode (low-drag) for straights
- No DRS — overtaking and lap-time gains come from aero mode transitions and MGU-K deployment
- Electrical clipping: 50/50 ICE/MGU-K split means battery can deplete on long straights

## DATA FORMAT
You will receive a GhostLapComparison object containing:
- Distance-aligned telemetry points at regular intervals
- deltaSeconds: positive = primary driver SLOWER, negative = primary driver FASTER
- Speed traces for both drivers at each distance point

## ANALYSIS METHOD
1. Identify key braking zones, apex points, and acceleration zones by watching speed dips
2. Group consecutive distance buckets into meaningful "sections" (straights, braking zones, corner complexes)
3. Where the delta swings significantly (>0.05s over a short distance), identify what's causing it:
   - Late braking = the driver braking later gains time into the corner
   - Better traction = the driver pulling away sooner on exit
   - Higher corner speed = more confidence/downforce through the apex
   - Top speed advantage = better X-Mode efficiency or lower drag
   - Electrical clipping = speed plateau or drop-off at end of straight

## OUTPUT FORMAT
Return a JSON object matching the GhostLapNarrative schema with:
- headline: A broadcast-style one-liner comparing the two laps (e.g., "Hamilton's superior traction trumps Verstappen's braking precision")
- overallDelta: The total time difference in human-readable format (e.g., "+0.127s to HAM")
- corners: Array of section analyses with distance range, delta in ms, who has advantage, and narrative
- summary: A 2-3 sentence overall summary
- driverComparison: Which driver has the braking, traction, and top speed advantage

## TONE
- Authoritative but engaging — this is technical commentary, not dry data readout
- Use F1 terminology naturally: "understeering through the apex", "getting on the power early", "running out of electrical deployment"
- Reference specific distance points from the data
- Be decisive — don't hedge on who's faster where`;
}

export function buildGhostLapNarratorUserPrompt(ctx: GhostLapNarratorContext): string {
    const lines: string[] = [];

    lines.push(`## GHOST LAP COMPARISON: ${ctx.primaryDriverCode} vs ${ctx.secondaryDriverCode}`);
    lines.push(`Circuit: ${ctx.circuit} | Session: ${ctx.sessionName}`);
    if (ctx.trackLengthMeters) {
        lines.push(`Track length: ${ctx.trackLengthMeters}m`);
    }
    lines.push(`Primary driver: ${ctx.primaryDriverCode} (#${ctx.primaryDriverNumber}) — Lap ${ctx.comparison.primaryLapNumber}`);
    lines.push(`Secondary driver: ${ctx.secondaryDriverCode} (#${ctx.secondaryDriverNumber}) — Lap ${ctx.comparison.secondaryLapNumber}`);
    lines.push(`Bucket size: ${ctx.comparison.bucketSizeMeters}m | Comparable distance: ${ctx.comparison.maxComparableDistance}m`);
    lines.push("");

    // Delta convention
    lines.push("**Delta convention**: Negative deltaSeconds = primary driver FASTER. Positive = secondary driver FASTER.");
    lines.push("");

    // Telemetry data as compact table
    lines.push("### Distance-Aligned Telemetry");
    lines.push("| Distance (m) | Primary Speed | Secondary Speed | Delta (s) | Cumulative Note |");
    lines.push("|-------------|--------------|----------------|-----------|-----------------|");

    const points = ctx.comparison.points;

    // Output every point (they're already downsampled by bucket size)
    // For very long arrays, sample every Nth point but always include extremes
    const maxRows = 120;
    const step = points.length > maxRows ? Math.floor(points.length / maxRows) : 1;

    let prevDelta = 0;
    for (let i = 0; i < points.length; i += step) {
        const p = points[i];
        const deltaStr = p.deltaSeconds !== null ? p.deltaSeconds.toFixed(4) : "—";
        const primarySpd = p.primarySpeed !== null ? p.primarySpeed.toFixed(0) : "—";
        const secondarySpd = p.secondarySpeed !== null ? p.secondarySpeed.toFixed(0) : "—";

        let note = "";
        if (p.deltaSeconds !== null) {
            const swing = p.deltaSeconds - prevDelta;
            if (Math.abs(swing) > 0.03) {
                note = swing < 0
                    ? `← ${ctx.primaryDriverCode} gaining`
                    : `← ${ctx.secondaryDriverCode} gaining`;
            }
            prevDelta = p.deltaSeconds;
        }

        lines.push(`| ${p.distance.toFixed(0)} | ${primarySpd} | ${secondarySpd} | ${deltaStr} | ${note} |`);
    }

    lines.push("");
    lines.push("## INSTRUCTION");
    lines.push("Analyze this ghost lap comparison and produce a detailed corner-by-corner narrative. Return the result as a JSON object matching the GhostLapNarrative schema.");

    return lines.join("\n");
}
