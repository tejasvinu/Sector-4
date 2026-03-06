import "server-only";

import { createGoogleGenerativeAI } from "@ai-sdk/google";

import { env } from "@/lib/env";

/**
 * Central AI provider configuration for Sector 4.
 *
 * Uses the Vercel AI SDK's Google Generative AI provider backed by
 * the Gemini family of models.  The API key is resolved from the
 * environment helper which supports both `GEMINI_API_KEY` and the
 * Vercel-standard `GOOGLE_GENERATIVE_AI_API_KEY`.
 */
const google = createGoogleGenerativeAI({
    apiKey: env.geminiApiKey,
});

/* ------------------------------------------------------------------ */
/*  Model aliases                                                      */
/* ------------------------------------------------------------------ */

/** Primary model — used for complex analysis, predictions, narration */
export const primaryModel = google("gemini-2.5-flash-preview-05-20");

/** Light model — used for classification, sentiment, short tasks */
export const liteModel = google("gemini-2.0-flash-lite");

/* ------------------------------------------------------------------ */
/*  Shared generation settings                                         */
/* ------------------------------------------------------------------ */

/** Default generation config for structured output calls */
export const defaultGenerationConfig = {
    temperature: 0.6,
    topP: 0.95,
    maxOutputTokens: 4096,
} as const;

/** Higher-creativity config for narrative outputs (Ghost Lap, etc.) */
export const narrativeGenerationConfig = {
    temperature: 0.8,
    topP: 0.95,
    maxOutputTokens: 6144,
} as const;

/** Low-temperature config for structured/deterministic outputs */
export const structuredGenerationConfig = {
    temperature: 0.2,
    topP: 0.9,
    maxOutputTokens: 4096,
} as const;
