import "server-only";

import { env } from "@/lib/env";
import type {
  OpenF1CarDataPoint,
  OpenF1Lap,
  OpenF1LocationPoint,
  OpenF1Meeting,
  OpenF1Query,
  OpenF1Session,
  OpenF1Stint,
  OpenF1TeamRadioMessage,
  OpenF1Weather,
} from "@/types/openf1";

const OPENF1_RATE_LIMITS = {
  perSecond: 3,
  perMinute: 30,
} as const;

const SECOND_WINDOW_MS = 1000;
const MINUTE_WINDOW_MS = 60_000;
const DEFAULT_TIMEOUT_MS = 60_000;
const DEFAULT_RETRY_ATTEMPTS = 3;
const DEFAULT_RETRY_DELAY_MS = 400;
const RETRYABLE_STATUS_CODES = new Set([408, 429, 500, 502, 503, 504]);

const requestTimestamps: number[] = [];
let requestQueue: Promise<void> = Promise.resolve();

export class OpenF1RequestError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly url?: string,
  ) {
    super(message);
    this.name = "OpenF1RequestError";
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function trimRequestTimestamps(now: number) {
  while (requestTimestamps.length > 0 && requestTimestamps[0] <= now - MINUTE_WINDOW_MS) {
    requestTimestamps.shift();
  }
}

async function waitForRateLimit() {
  while (true) {
    const now = Date.now();

    trimRequestTimestamps(now);

    const timestampsInLastSecond = requestTimestamps.filter(
      (timestamp) => timestamp > now - SECOND_WINDOW_MS,
    );

    if (
      requestTimestamps.length < OPENF1_RATE_LIMITS.perMinute &&
      timestampsInLastSecond.length < OPENF1_RATE_LIMITS.perSecond
    ) {
      requestTimestamps.push(now);
      return;
    }

    const secondWaitMs =
      timestampsInLastSecond.length >= OPENF1_RATE_LIMITS.perSecond
        ? SECOND_WINDOW_MS - (now - timestampsInLastSecond[0])
        : 0;

    const minuteWaitMs =
      requestTimestamps.length >= OPENF1_RATE_LIMITS.perMinute
        ? MINUTE_WINDOW_MS - (now - requestTimestamps[0])
        : 0;

    await sleep(Math.max(secondWaitMs, minuteWaitMs, 50));
  }
}

function scheduleRequest<T>(task: () => Promise<T>) {
  const scheduledTask = requestQueue.then(task);
  requestQueue = scheduledTask.then(
    () => undefined,
    () => undefined,
  );

  return scheduledTask;
}

function buildSearchParams(query?: OpenF1Query) {
  const params = new URLSearchParams();

  if (!query) {
    return params;
  }

  for (const [key, rawValue] of Object.entries(query)) {
    const values = Array.isArray(rawValue) ? rawValue : [rawValue];

    for (const value of values) {
      if (value === null || value === undefined) {
        continue;
      }

      params.append(key, String(value));
    }
  }

  return params;
}

function parseRetryAfter(retryAfter: string | null) {
  if (!retryAfter) {
    return null;
  }

  const retryAfterSeconds = Number(retryAfter);

  if (!Number.isNaN(retryAfterSeconds)) {
    return retryAfterSeconds * 1000;
  }

  const retryAt = Date.parse(retryAfter);

  if (Number.isNaN(retryAt)) {
    return null;
  }

  return Math.max(retryAt - Date.now(), 0);
}

function isRetryableNetworkError(error: unknown) {
  if (error instanceof OpenF1RequestError) {
    return false;
  }

  if (!(error instanceof Error)) {
    return false;
  }

  return error.name === "AbortError" || error.name === "TypeError";
}

function formatErrorMessage(status: number, url: string, body: string) {
  const trimmedBody = body.trim();
  const suffix = trimmedBody ? `: ${trimmedBody.slice(0, 200)}` : "";

  return `OpenF1 request failed with status ${status} for ${url}${suffix}`;
}

export function buildOpenF1Url(endpoint: string, query?: OpenF1Query) {
  const normalizedBaseUrl = env.openF1BaseUrl.endsWith("/")
    ? env.openF1BaseUrl
    : `${env.openF1BaseUrl}/`;

  const url = new URL(endpoint.replace(/^\//, ""), normalizedBaseUrl);
  const params = buildSearchParams(query);

  url.search = params.toString();

  return url;
}

export async function openF1Fetch<T>(
  endpoint: string,
  query?: OpenF1Query,
  init?: RequestInit,
) {
  return scheduleRequest(async () => {
    const url = buildOpenF1Url(endpoint, query);
    const headers = new Headers(init?.headers);

    headers.set("accept", "application/json");

    for (let attempt = 0; attempt <= DEFAULT_RETRY_ATTEMPTS; attempt += 1) {
      await waitForRateLimit();

      try {
        const response = await fetch(url, {
          ...init,
          cache: "no-store",
          headers,
          signal: init?.signal ?? AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
        });

        if (response.ok) {
          return (await response.json()) as T;
        }

        const body = await response.text();

        if (attempt < DEFAULT_RETRY_ATTEMPTS && RETRYABLE_STATUS_CODES.has(response.status)) {
          const retryDelayMs =
            parseRetryAfter(response.headers.get("retry-after")) ??
            DEFAULT_RETRY_DELAY_MS * 2 ** attempt;

          await sleep(retryDelayMs);
          continue;
        }

        throw new OpenF1RequestError(
          formatErrorMessage(response.status, url.toString(), body),
          response.status,
          url.toString(),
        );
      } catch (error) {
        if (attempt < DEFAULT_RETRY_ATTEMPTS && isRetryableNetworkError(error)) {
          await sleep(DEFAULT_RETRY_DELAY_MS * 2 ** attempt);
          continue;
        }

        if (error instanceof OpenF1RequestError) {
          throw error;
        }

        throw new OpenF1RequestError(
          error instanceof Error ? error.message : "Unknown OpenF1 request error",
          undefined,
          url.toString(),
        );
      }
    }

    throw new OpenF1RequestError("OpenF1 request exhausted all retry attempts", undefined, url.toString());
  });
}

export function getSessions(query?: OpenF1Query) {
  return openF1Fetch<OpenF1Session[]>("sessions", query);
}

export function getMeetings(query?: OpenF1Query) {
  return openF1Fetch<OpenF1Meeting[]>("meetings", query);
}

export function getLaps(query?: OpenF1Query) {
  return openF1Fetch<OpenF1Lap[]>("laps", query);
}

export function getStints(query?: OpenF1Query) {
  return openF1Fetch<OpenF1Stint[]>("stints", query);
}

export function getCarData(query?: OpenF1Query) {
  return openF1Fetch<OpenF1CarDataPoint[]>("car_data", query);
}

export function getLocation(query?: OpenF1Query) {
  return openF1Fetch<OpenF1LocationPoint[]>("location", query);
}

export function getWeather(query?: OpenF1Query) {
  return openF1Fetch<OpenF1Weather[]>("weather", query);
}

export function getTeamRadio(query?: OpenF1Query) {
  return openF1Fetch<OpenF1TeamRadioMessage[]>("team_radio", query);
}

export async function getSessionByKey(sessionKey: number | string) {
  const sessions = await getSessions({ session_key: sessionKey });
  return sessions[0] ?? null;
}

export async function getLatestSession() {
  return getSessionByKey("latest");
}

export async function getMeetingByKey(meetingKey: number | string) {
  const meetings = await getMeetings({ meeting_key: meetingKey });
  return meetings[0] ?? null;
}

export async function pingOpenF1() {
  const startedAt = Date.now();

  try {
    const sessions = await getSessions({
      year: 2023,
      country_name: "Belgium",
      session_name: "Sprint Qualifying",
    });

    return {
      ok: sessions.length > 0,
      baseUrl: env.openF1BaseUrl,
      latencyMs: Date.now() - startedAt,
      resultCount: sessions.length,
      sample: sessions[0]
        ? {
            country: sessions[0].country_name,
            sessionKey: sessions[0].session_key,
            sessionName: sessions[0].session_name,
            year: sessions[0].year,
          }
        : null,
    };
  } catch (error) {
    return {
      ok: false,
      baseUrl: env.openF1BaseUrl,
      latencyMs: Date.now() - startedAt,
      error: error instanceof Error ? error.message : "Unknown OpenF1 connectivity error",
    };
  }
}
