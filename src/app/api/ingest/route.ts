import { NextRequest } from "next/server";

import { IngestSessionError, ingestSessionAction } from "@/actions/ingest-session";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

function parseBoolean(value: string | null) {
  if (value === null) {
    return undefined;
  }

  const normalizedValue = value.trim().toLowerCase();

  if (["1", "true", "yes", "on"].includes(normalizedValue)) {
    return true;
  }

  if (["0", "false", "no", "off"].includes(normalizedValue)) {
    return false;
  }

  return undefined;
}

function parseSessionKey(value: string | null) {
  if (!value) {
    return undefined;
  }

  const normalizedValue = value.trim();
  const numericValue = Number(normalizedValue);

  if (Number.isInteger(numericValue) && String(numericValue) === normalizedValue) {
    return numericValue;
  }

  return normalizedValue;
}

function parseDriverNumbers(value: string | null) {
  if (!value) {
    return undefined;
  }

  const driverNumbers = value
    .split(",")
    .map((segment) => Number(segment.trim()))
    .filter((driverNumber) => Number.isInteger(driverNumber) && driverNumber > 0);

  return driverNumbers.length > 0 ? driverNumbers : undefined;
}

function parseGhostLapPair(value: string | null) {
  const driverNumbers = parseDriverNumbers(value);

  if (!driverNumbers || driverNumbers.length !== 2) {
    return undefined;
  }

  return [driverNumbers[0], driverNumbers[1]] as [number, number];
}

function isAuthorized(request: NextRequest) {
  if (!env.cronSecret) {
    return true;
  }

  return request.headers.get("authorization") === `Bearer ${env.cronSecret}`;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return Response.json(
      {
        ok: false,
        error: "Unauthorized",
      },
      {
        status: 401,
      },
    );
  }

  const searchParams = request.nextUrl.searchParams;
  const sessionKey = parseSessionKey(searchParams.get("sessionKey") ?? searchParams.get("session_key"));
  const driverNumbers = parseDriverNumbers(searchParams.get("driverNumbers"));
  const ghostLapPair = parseGhostLapPair(searchParams.get("ghostLapPair"));
  const persist = parseBoolean(searchParams.get("persist")) ?? true;
  const allowLive = parseBoolean(searchParams.get("allowLive")) ?? false;

  try {
    const result = await ingestSessionAction({
      sessionKey,
      driverNumbers,
      ghostLapPair,
      persist,
      allowLive,
    });

    return Response.json({
      ok: true,
      requestedAt: new Date().toISOString(),
      result,
    });
  } catch (error) {
    if (error instanceof IngestSessionError) {
      return Response.json(
        {
          ok: false,
          error: error.message,
        },
        {
          status: error.status,
        },
      );
    }

    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown ingest error",
      },
      {
        status: 500,
      },
    );
  }
}
