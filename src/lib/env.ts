import "server-only";

import { z } from "zod";

const rawEnvSchema = z.object({
  MONGODB_URI: z.string().trim().min(1).optional(),
  GEMINI_API_KEY: z.string().trim().min(1).optional(),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().trim().min(1).optional(),
  OPENF1_BASE_URL: z.string().trim().url().optional(),
  OPENF1_API_URL: z.string().trim().url().optional(),
  CRON_SECRET: z.string().trim().min(1).optional(),
});

const parsedEnv = rawEnvSchema.parse({
  MONGODB_URI: process.env.MONGODB_URI,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  GOOGLE_GENERATIVE_AI_API_KEY: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  OPENF1_BASE_URL: process.env.OPENF1_BASE_URL,
  OPENF1_API_URL: process.env.OPENF1_API_URL,
  CRON_SECRET: process.env.CRON_SECRET,
});

function missingEnv(name: string): never {
  throw new Error(`Missing required environment variable: ${name}`);
}

export const env = {
  get mongodbUri() {
    return parsedEnv.MONGODB_URI ?? missingEnv("MONGODB_URI");
  },
  get geminiApiKey() {
    return parsedEnv.GEMINI_API_KEY ??
      parsedEnv.GOOGLE_GENERATIVE_AI_API_KEY ??
      missingEnv("GEMINI_API_KEY");
  },
  get openF1BaseUrl() {
    return parsedEnv.OPENF1_BASE_URL ?? parsedEnv.OPENF1_API_URL ?? "https://api.openf1.org/v1";
  },
  get cronSecret() {
    return parsedEnv.CRON_SECRET;
  },
};

export function getConfiguredEnvStatus() {
  return {
    mongodbConfigured: Boolean(parsedEnv.MONGODB_URI),
    geminiConfigured: Boolean(parsedEnv.GEMINI_API_KEY ?? parsedEnv.GOOGLE_GENERATIVE_AI_API_KEY),
    openF1BaseUrl: env.openF1BaseUrl,
    cronConfigured: Boolean(parsedEnv.CRON_SECRET),
  };
}
