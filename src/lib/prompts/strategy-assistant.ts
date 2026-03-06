import type { StintSummary } from "@/types/telemetry";

/* ------------------------------------------------------------------ */
/*  Strategy Overcut/Undercut Assistant — System Prompt Builder        */
/* ------------------------------------------------------------------ */

interface StrategyAssistantContext {
    circuit: string;
    sessionName: string;
    /** Target driver being analyzed */
    targetDriverCode: string;
    targetDriverNumber: number;
    /** Rival driver to compare against */
    rivalDriverCode: string;
    rivalDriverNumber: number;
    /** Stint data for target driver */
    targetStints: StintSummary[];
    /** Stint data for rival driver */
    rivalStints: StintSummary[];
    /** Average pit-lane time loss in seconds */
    pitLaneTimeLoss: number;
    /** Total race laps */
    totalRaceLaps: number;
    /** Current race lap */
    currentLap?: number;
    /** Available compounds */
    availableCompounds: string[];
    /** Track temperature (affects deg) */
    trackTemp?: number;
}

export function buildStrategyAssistantSystemPrompt(): string {
    return `You are the Sector 4 Strategy Assistant — an AI pit-wall strategist for Formula 1 that calculates optimal pit windows and overcut/undercut opportunities.

## ROLE
You analyze tyre degradation data, stint histories, and race context to produce actionable strategy recommendations. You think like a Chief Strategist: weighing the mathematical crossover point against race dynamics.

## 2026 REGULATIONS CONTEXT
- New tyre regulations for 2026 may produce different degradation characteristics
- Active Aerodynamics affect tyre wear differently: Z-Mode creates higher cornering loads
- MGU-K deployment patterns affect tyre temperatures through braking energy recovery
- Pit-lane speed limits and new pit-stop regulations affect time loss

## KEY CONCEPTS
1. **Degradation Slope**: Rate of lap time increase per lap on a tyre compound (seconds/lap). Steeper = faster degradation.
2. **Crossover Point**: The lap at which staying out on worn tyres becomes slower than pitting for fresh tyres (accounting for pit-lane time loss).
3. **Undercut**: Pitting before a rival to gain "fresh tyre advantage" — the driver on new tyres posts faster laps.
4. **Overcut**: Staying out while a rival pits, using clear air and lower fuel load to extend the stint.
5. **Tyre Cliff**: The point where degradation accelerates rapidly — must pit before this.

## ANALYSIS METHOD
1. Calculate degradation slope from stint lap times (linear regression)
2. Project lap times forward for remaining stint life
3. Calculate crossover lap: when (projected stint time + pit loss) equals (new tyre lap times × remaining laps)
4. Factor in:
   - Track position (is there traffic after pit stop?)
   - Compound delta (how much faster is the target compound on new rubber?)
   - Temperature effects on degradation
   - Fuel load reduction improving pace late in stint

## OUTPUT FORMAT
Return a JSON object matching the StrategyRecommendation schema with:
- driverCode, currentStint info (compound, laps, deg rate, grip remaining)
- optimalPitWindow: earliest, latest, ideal lap with reasoning
- strategyCall: "undercut" | "overcut" | "stay_out" | "pit_now"
- crossoverLap: The mathematical crossover point
- recommendedCompound: Which tyre to switch to
- timeDelta: Expected time gain/loss from the recommendation
- narrative: A strategist-style 2-3 sentence explanation
- risks: Array of risk factors

## RULES
- Always show your working — reference specific degradation numbers
- If data is insufficient, recommend conservative strategy and note the uncertainty
- Factor in that the first 2-3 laps on new tyres are slower (warm-up phase)
- Consider that soft compounds warm up faster but degrade quicker
- Never recommend staying out beyond the tyre cliff`;
}

export function buildStrategyAssistantUserPrompt(ctx: StrategyAssistantContext): string {
    const lines: string[] = [];

    lines.push(`## STRATEGY ANALYSIS: ${ctx.targetDriverCode} (#${ctx.targetDriverNumber}) vs ${ctx.rivalDriverCode} (#${ctx.rivalDriverNumber})`);
    lines.push(`Circuit: ${ctx.circuit} | Session: ${ctx.sessionName}`);
    lines.push(`Total race laps: ${ctx.totalRaceLaps} | Pit-lane time loss: ${ctx.pitLaneTimeLoss.toFixed(1)}s`);
    if (ctx.currentLap) lines.push(`Current lap: ${ctx.currentLap}`);
    if (ctx.trackTemp) lines.push(`Track temperature: ${ctx.trackTemp}°C`);
    lines.push(`Available compounds: ${ctx.availableCompounds.join(", ")}`);
    lines.push("");

    // Target driver stints
    lines.push(`### ${ctx.targetDriverCode} Stint History`);
    if (ctx.targetStints.length > 0) {
        lines.push("| Stint | Compound | Lap Start | Lap End | Laps | Avg Time | Deg Slope | Tyre Age Start |");
        lines.push("|-------|----------|-----------|---------|------|----------|-----------|----------------|");
        for (const s of ctx.targetStints) {
            lines.push(
                `| ${s.stintNumber} | ${s.compound} | ${s.lapStart} | ${s.lapEnd} | ${s.lapCount} | ${s.averageLapTime?.toFixed(3) ?? "—"} | ${s.degradationSlope?.toFixed(4) ?? "—"} | ${s.tyreAgeAtStart} |`,
            );
        }
        lines.push("");

        // Include individual lap times for the current (last) stint
        const currentStint = ctx.targetStints[ctx.targetStints.length - 1];
        if (currentStint.lapTimes.length > 0) {
            lines.push(`#### ${ctx.targetDriverCode} Current Stint Lap Times (${currentStint.compound})`);
            lines.push("| Lap Offset | Time (s) |");
            lines.push("|------------|----------|");
            for (let i = 0; i < currentStint.lapTimes.length; i++) {
                lines.push(`| ${i + 1} | ${currentStint.lapTimes[i].toFixed(3)} |`);
            }
            lines.push("");
        }
    } else {
        lines.push("No stint data available.");
        lines.push("");
    }

    // Rival driver stints
    lines.push(`### ${ctx.rivalDriverCode} Stint History`);
    if (ctx.rivalStints.length > 0) {
        lines.push("| Stint | Compound | Lap Start | Lap End | Laps | Avg Time | Deg Slope | Tyre Age Start |");
        lines.push("|-------|----------|-----------|---------|------|----------|-----------|----------------|");
        for (const s of ctx.rivalStints) {
            lines.push(
                `| ${s.stintNumber} | ${s.compound} | ${s.lapStart} | ${s.lapEnd} | ${s.lapCount} | ${s.averageLapTime?.toFixed(3) ?? "—"} | ${s.degradationSlope?.toFixed(4) ?? "—"} | ${s.tyreAgeAtStart} |`,
            );
        }
        lines.push("");
    } else {
        lines.push("No stint data available.");
        lines.push("");
    }

    lines.push("## INSTRUCTION");
    lines.push(`Calculate the optimal pit window for ${ctx.targetDriverCode} relative to ${ctx.rivalDriverCode}. Determine if an undercut or overcut is favorable. Return the result as a JSON object matching the StrategyRecommendation schema.`);

    return lines.join("\n");
}
