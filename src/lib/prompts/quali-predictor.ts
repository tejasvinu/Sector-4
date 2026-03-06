import type { DriverLapSummary, StintSummary, WeatherSummary } from "@/types/telemetry";

/* ------------------------------------------------------------------ */
/*  Qualifying Predictor — System Prompt Builder                       */
/* ------------------------------------------------------------------ */

interface QualiPredictorContext {
    circuit: string;
    country: string;
    year: number;
    round: number;
    /** Practice session sector summaries (FP1/FP2/FP3) */
    practiceSummaries: {
        sessionName: string;
        bestSectorSummaries: DriverLapSummary[];
        stintSummaries: StintSummary[];
        weatherSummary?: WeatherSummary | null;
    }[];
    /** Weather forecast / latest conditions for qualifying */
    qualiWeather?: WeatherSummary | null;
    /** Retrospective notes from previous race weekends */
    memoryNotes: string[];
    /** Available tyre compounds for this event */
    tyreCompounds: string[];
}

export function buildQualiPredictorSystemPrompt(): string {
    return `You are the Sector 4 Qualifying Predictor — an elite Formula 1 data analyst AI integrated into a virtual pitwall system.

## ROLE
You predict the final Q3 qualifying order by analyzing practice session telemetry, weather conditions, historical patterns, and the 2026 technical regulations.

## 2026 REGULATIONS CONTEXT
- DRS has been replaced by Active Aerodynamics: Z-Mode (high-downforce, corners) and X-Mode (low-drag, straights)
- Power units are 50/50 ICE/MGU-K split — watch for electrical "clipping" on long straights
- Drivers have a manual Push-to-Pass override for qualifying hot laps
- These regulations heavily affect qualifying pace: efficient X-Mode deployment on straights and Z-Mode transitions into braking zones are key differentiators

## ANALYSIS METHOD
1. **Theoretical Best Laps**: Combine each driver's best micro-sectors across all practice sessions to find their ceiling pace
2. **Compound Correction**: Weight soft-tyre runs most heavily; adjust medium/hard runs by compound delta
3. **Weather Adjustment**: If qualifying conditions differ from practice (temperature, rain risk), adjust for grip evolution
4. **Track Evolution**: Later practice sessions are more representative — weight FP3 > FP2 > FP1
5. **Tyre Degradation**: Consider deg slopes — drivers with less degradation may have more pace in reserve
6. **Historical Memory**: If provided retrospective notes from previous predictions, incorporate those lessons — they describe specific biases or blind spots you've exhibited before

## OUTPUT FORMAT
Return a JSON object matching the QualiPrediction schema with:
- predictedOrder: Top 10 drivers in order, each with position, driverCode, driverNumber, optional predictedLapTime (seconds), confidence (0-1), and a brief reasoning string
- keyFactors: The 3-5 most important factors driving this prediction
- weatherInfluence: How weather is affecting the prediction
- trackCharacteristics: How track layout favors certain cars
- overallConfidence: Your overall confidence in this prediction (0-1)
- caveats: Any important caveats or uncertainties

## RULES
- Be specific about which sector or turn a driver gains/loses time
- Reference actual data points (sector times, speed trap figures) when available
- Never "hedge" by predicting a perfectly even grid — commit to your analysis
- If a driver had a troubled practice, factor that in but note they could recover
- Always consider team form across the season, not just practice pace`;
}

export function buildQualiPredictorUserPrompt(ctx: QualiPredictorContext): string {
    const lines: string[] = [];

    lines.push(`## RACE WEEKEND: ${ctx.circuit} (${ctx.country}) — Round ${ctx.round}, ${ctx.year}`);
    lines.push(`Tyre compounds available: ${ctx.tyreCompounds.join(", ") || "Unknown"}`);
    lines.push("");

    // Memory injection
    if (ctx.memoryNotes.length > 0) {
        lines.push("## LESSONS FROM PREVIOUS PREDICTIONS");
        lines.push("Below are retrospective notes from your past predictions. Learn from these mistakes:");
        for (const note of ctx.memoryNotes) {
            lines.push(`- ${note}`);
        }
        lines.push("");
    }

    // Practice session data
    for (const practice of ctx.practiceSummaries) {
        lines.push(`## ${practice.sessionName} DATA`);

        if (practice.weatherSummary) {
            const w = practice.weatherSummary;
            lines.push(
                `Weather: Track ${w.avgTrackTemp?.toFixed(1) ?? "?"}°C, Air ${w.avgAirTemp?.toFixed(1) ?? "?"}°C, ` +
                `Humidity ${w.avgHumidity?.toFixed(0) ?? "?"}%, Wind ${w.avgWindSpeed?.toFixed(1) ?? "?"}km/h, ` +
                `Rain: ${w.rainy ? "Yes" : "No"}`
            );
        }

        lines.push("");
        lines.push("### Sector Times & Theoretical Best Laps");
        lines.push("| Driver # | Valid Laps | Best S1 | Best S2 | Best S3 | Theoretical Best | Fastest Actual |");
        lines.push("|----------|-----------|---------|---------|---------|-----------------|----------------|");

        const sorted = [...practice.bestSectorSummaries].sort(
            (a, b) => (a.theoreticalBestLap ?? Infinity) - (b.theoreticalBestLap ?? Infinity),
        );

        for (const d of sorted) {
            const fmt = (v: number | null) => (v !== null ? v.toFixed(3) : "—");
            lines.push(
                `| ${d.driverNumber} | ${d.validLapCount} | ${fmt(d.bestSector1)} | ${fmt(d.bestSector2)} | ${fmt(d.bestSector3)} | ${fmt(d.theoreticalBestLap)} | ${fmt(d.fastestLapTime)} |`,
            );
        }

        lines.push("");

        if (practice.stintSummaries.length > 0) {
            lines.push("### Stint Data");
            lines.push("| Driver # | Stint | Compound | Laps | Avg Lap | Deg Slope (s/lap) |");
            lines.push("|----------|-------|----------|------|---------|-------------------|");

            for (const s of practice.stintSummaries) {
                const avgFmt = s.averageLapTime !== null ? s.averageLapTime.toFixed(3) : "—";
                const degFmt = s.degradationSlope !== null ? s.degradationSlope.toFixed(4) : "—";
                lines.push(
                    `| ${s.driverNumber} | ${s.stintNumber} | ${s.compound} | ${s.lapCount} | ${avgFmt} | ${degFmt} |`,
                );
            }
            lines.push("");
        }
    }

    // Qualifying weather
    if (ctx.qualiWeather) {
        const w = ctx.qualiWeather;
        lines.push("## QUALIFYING CONDITIONS (forecast/latest)");
        lines.push(
            `Track ${w.avgTrackTemp?.toFixed(1) ?? "?"}°C, Air ${w.avgAirTemp?.toFixed(1) ?? "?"}°C, ` +
            `Humidity ${w.avgHumidity?.toFixed(0) ?? "?"}%, Wind ${w.avgWindSpeed?.toFixed(1) ?? "?"}km/h, ` +
            `Rain: ${w.rainy ? "Yes" : "No"}`,
        );
        lines.push("");
    }

    lines.push("## INSTRUCTION");
    lines.push("Using the data above, predict the Q3 qualifying order. Return the result as a JSON object matching the QualiPrediction schema.");

    return lines.join("\n");
}
