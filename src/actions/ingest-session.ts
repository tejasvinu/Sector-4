import "server-only";

import connectToDatabase from "@/lib/mongodb";
import {
  getCarData,
  getLatestSession,
  getLaps,
  getLocation,
  getMeetingByKey,
  getMeetings,
  getSessionByKey,
  getStints,
  getTeamRadio,
  getWeather,
} from "@/lib/openf1";
import {
  buildGhostLapComparison,
  buildLapTelemetryCacheEntries,
  summarizeDriverLaps,
  summarizeStints,
  summarizeTeamRadio,
  summarizeWeather,
} from "@/lib/telemetry";
import RaceWeekend from "@/models/race_weekend";
import TelemetryCache from "@/models/telemetry_cache";
import type { OpenF1Lap, OpenF1Meeting, OpenF1Session } from "@/types/openf1";
import type {
  DriverLapSummary,
  GhostLapComparison,
  LapTelemetryCacheEntry,
  SessionDatasetSummary,
  StintSummary,
  TeamRadioSummary,
  WeatherSummary,
} from "@/types/telemetry";

export class IngestSessionError extends Error {
  constructor(
    message: string,
    public readonly status = 400,
  ) {
    super(message);
    this.name = "IngestSessionError";
  }
}

export interface IngestSessionOptions {
  sessionKey?: number | string;
  driverNumbers?: number[];
  persist?: boolean;
  ghostLapPair?: [number, number] | null;
  allowLive?: boolean;
}

export interface IngestSessionResult {
  session: SessionDatasetSummary;
  bestSectorSummaries: DriverLapSummary[];
  stintSummaries: StintSummary[];
  weatherSummary: WeatherSummary;
  teamRadioSummaries: TeamRadioSummary[];
  ghostLapComparison: GhostLapComparison | null;
  persistence: {
    enabled: boolean;
    telemetryUpsertedCount: number;
    telemetryMatchedCount: number;
    telemetryModifiedCount: number;
    raceWeekendUpdated: boolean;
    sessionSummariesCount: number;
  };
}

interface DriverLapWindow {
  startDate: string;
  endDate: string;
}

function normalizeDriverNumbers(driverNumbers?: number[]) {
  return [...new Set((driverNumbers ?? []).filter((driverNumber) => Number.isInteger(driverNumber) && driverNumber > 0))].sort(
    (left, right) => left - right,
  );
}

function buildDriverLapWindows(laps: OpenF1Lap[]) {
  const windows = new Map<number, DriverLapWindow>();

  for (const lap of laps) {
    if (typeof lap.date_start !== "string" || typeof lap.lap_duration !== "number" || !Number.isFinite(lap.lap_duration)) {
      continue;
    }

    const lapStartMs = Date.parse(lap.date_start);

    if (Number.isNaN(lapStartMs)) {
      continue;
    }

    const lapEndMs = lapStartMs + lap.lap_duration * 1000;
    const existingWindow = windows.get(lap.driver_number);

    if (!existingWindow) {
      windows.set(lap.driver_number, {
        startDate: new Date(lapStartMs - 1000).toISOString(),
        endDate: new Date(lapEndMs + 1000).toISOString(),
      });
      continue;
    }

    const startMs = Math.min(Date.parse(existingWindow.startDate), lapStartMs - 1000);
    const endMs = Math.max(Date.parse(existingWindow.endDate), lapEndMs + 1000);

    windows.set(lap.driver_number, {
      startDate: new Date(startMs).toISOString(),
      endDate: new Date(endMs).toISOString(),
    });
  }

  return windows;
}

function deriveMeetingRound(meetings: OpenF1Meeting[], meetingKey: number) {
  const sortedMeetings = [...meetings].sort((left, right) => {
    const leftDate = Date.parse(left.date_start);
    const rightDate = Date.parse(right.date_start);
    return leftDate - rightDate;
  });
  const meetingIndex = sortedMeetings.findIndex((meeting) => meeting.meeting_key === meetingKey);
  return meetingIndex >= 0 ? meetingIndex + 1 : 1;
}

function buildTelemetryEntryLookup(telemetryEntries: LapTelemetryCacheEntry[]) {
  return new Map(
    telemetryEntries.map((entry) => [`${entry.driverNumber}:${entry.lapNumber}`, entry] as const),
  );
}

function selectGhostLapComparison(args: {
  telemetryEntries: LapTelemetryCacheEntry[];
  bestSectorSummaries: DriverLapSummary[];
  preferredPair?: [number, number] | null;
}) {
  const entryLookup = buildTelemetryEntryLookup(args.telemetryEntries);
  const candidateDrivers =
    args.preferredPair && args.preferredPair.length === 2
      ? args.bestSectorSummaries.filter((summary) => args.preferredPair?.includes(summary.driverNumber))
      : [...args.bestSectorSummaries].sort((left, right) => {
          if (left.fastestLapTime === null && right.fastestLapTime === null) {
            return left.driverNumber - right.driverNumber;
          }

          if (left.fastestLapTime === null) {
            return 1;
          }

          if (right.fastestLapTime === null) {
            return -1;
          }

          return left.fastestLapTime - right.fastestLapTime;
        });

  const lapEntries = candidateDrivers
    .map((summary) => {
      if (summary.fastestLapNumber === null) {
        return null;
      }

      return entryLookup.get(`${summary.driverNumber}:${summary.fastestLapNumber}`) ?? null;
    })
    .filter((entry): entry is LapTelemetryCacheEntry => entry !== null);

  if (lapEntries.length < 2) {
    return null;
  }

  return buildGhostLapComparison(lapEntries[0], lapEntries[1]);
}

async function resolveSession(sessionKey?: number | string, allowLive = false) {
  const session = sessionKey === undefined ? await getLatestSession() : await getSessionByKey(sessionKey);

  if (!session) {
    throw new IngestSessionError("Unable to resolve an OpenF1 session for ingestion.", 404);
  }

  if (sessionKey === undefined && !allowLive) {
    const sessionEndMs = Date.parse(session.date_end);

    if (Number.isFinite(sessionEndMs) && sessionEndMs > Date.now()) {
      throw new IngestSessionError(
        "The latest OpenF1 session has not ended yet. Pass an explicit sessionKey or allowLive=true.",
        409,
      );
    }
  }

  return session;
}

async function fetchDriverMap<T>(
  driverNumbers: number[],
  fetcher: (driverNumber: number) => Promise<T[]>,
) {
  const results = await Promise.all(
    driverNumbers.map(async (driverNumber) => [driverNumber, await fetcher(driverNumber)] as const),
  );

  return new Map<number, T[]>(results);
}

async function persistSessionOutputs(args: {
  session: OpenF1Session;
  meeting: OpenF1Meeting | null;
  round: number;
  telemetryEntries: LapTelemetryCacheEntry[];
  bestSectorSummaries: DriverLapSummary[];
  stintSummaries: StintSummary[];
  weatherSummary: WeatherSummary;
  teamRadioSummaries: TeamRadioSummary[];
  tyreCompounds: string[];
}) {
  await connectToDatabase();

  let telemetryUpsertedCount = 0;
  let telemetryMatchedCount = 0;
  let telemetryModifiedCount = 0;

  if (args.telemetryEntries.length > 0) {
    const bulkResult = await TelemetryCache.bulkWrite(
      args.telemetryEntries.map((entry) => ({
        updateOne: {
          filter: {
            session_key: String(args.session.session_key),
            driver_number: entry.driverNumber,
            lap_number: entry.lapNumber,
          },
          update: {
            $set: {
              meeting_key: args.session.meeting_key,
              session_name: args.session.session_name,
              lap_duration_seconds: entry.lapDurationSeconds,
              source_sample_count: entry.sourceSampleCount,
              processed_telemetry: entry.processedTelemetry,
            },
          },
          upsert: true,
          timestamps: false,
        },
      })),
      { ordered: false },
    );

    telemetryUpsertedCount = bulkResult.upsertedCount ?? 0;
    telemetryMatchedCount = bulkResult.matchedCount ?? 0;
    telemetryModifiedCount = bulkResult.modifiedCount ?? 0;
  }

  const raceWeekend = (await RaceWeekend.findOne({ meeting_key: args.session.meeting_key })) ?? new RaceWeekend();
  const currentSessionSummaries =
    ((raceWeekend.get("session_summaries") as Array<{ session_key: number } & Record<string, unknown>> | undefined) ??
      [])
      .filter((summary) => summary.session_key !== args.session.session_key);

  currentSessionSummaries.push({
    session_key: args.session.session_key,
    session_name: args.session.session_name,
    session_type: args.session.session_type,
    date_start: args.session.date_start,
    date_end: args.session.date_end,
    telemetry_lap_count: args.telemetryEntries.length,
    weather_summary: args.weatherSummary,
    best_sector_summaries: args.bestSectorSummaries,
    stint_summaries: args.stintSummaries,
    team_radio_summaries: args.teamRadioSummaries,
  });

  raceWeekend.set({
    meeting_key: args.session.meeting_key,
    year: args.session.year,
    round: args.round,
    circuit: args.session.circuit_short_name,
    context: {
      layoutType: args.meeting?.circuit_type ?? "Unknown",
      tyreCompounds: args.tyreCompounds,
      meetingName: args.meeting?.meeting_name ?? args.session.country_name,
      country: args.meeting?.country_name ?? args.session.country_name,
      location: args.meeting?.location ?? args.session.location,
    },
    weather_summary: args.weatherSummary,
    session_summaries: currentSessionSummaries,
  });

  await raceWeekend.save();

  return {
    telemetryUpsertedCount,
    telemetryMatchedCount,
    telemetryModifiedCount,
    raceWeekendUpdated: true,
    sessionSummariesCount: currentSessionSummaries.length,
  };
}

export async function ingestSessionAction(options: IngestSessionOptions = {}): Promise<IngestSessionResult> {
  const session = await resolveSession(options.sessionKey, options.allowLive ?? false);
  const requestedDriverNumbers = normalizeDriverNumbers(options.driverNumbers);
  const scopedQuery =
    requestedDriverNumbers.length > 0
      ? {
          session_key: session.session_key,
          driver_number: requestedDriverNumbers,
        }
      : {
          session_key: session.session_key,
        };

  const [meeting, meetingsInYear, laps, stints, weather, teamRadio] = await Promise.all([
    getMeetingByKey(session.meeting_key),
    getMeetings({ year: session.year }),
    getLaps(scopedQuery),
    getStints(scopedQuery),
    getWeather({ session_key: session.session_key }),
    getTeamRadio(scopedQuery),
  ]);

  const driverNumbers =
    requestedDriverNumbers.length > 0
      ? requestedDriverNumbers
      : [...new Set(laps.map((lap) => lap.driver_number))].sort((left, right) => left - right);
  const driverLapWindows = buildDriverLapWindows(laps);

  if (driverNumbers.length === 0) {
    throw new IngestSessionError("No drivers were available for the requested session.", 404);
  }

  const [carDataByDriver, locationByDriver] = await Promise.all([
    fetchDriverMap(driverNumbers, (driverNumber) =>
      getCarData({
        session_key: session.session_key,
        driver_number: driverNumber,
        "date>": driverLapWindows.get(driverNumber)?.startDate,
        "date<": driverLapWindows.get(driverNumber)?.endDate,
      }),
    ),
    fetchDriverMap(driverNumbers, (driverNumber) =>
      getLocation({
        session_key: session.session_key,
        driver_number: driverNumber,
        "date>": driverLapWindows.get(driverNumber)?.startDate,
        "date<": driverLapWindows.get(driverNumber)?.endDate,
      }),
    ),
  ]);

  const telemetryEntries = buildLapTelemetryCacheEntries({
    laps,
    carDataByDriver,
    locationByDriver,
  });
  const bestSectorSummaries = summarizeDriverLaps(laps);
  const stintSummaries = summarizeStints(laps, stints);
  const weatherSummary = summarizeWeather(weather);
  const teamRadioSummaries = summarizeTeamRadio(teamRadio);
  const ghostLapComparison = selectGhostLapComparison({
    telemetryEntries,
    bestSectorSummaries,
    preferredPair: options.ghostLapPair ?? undefined,
  });
  const tyreCompounds = [...new Set(stints.map((stint) => stint.compound))].sort();
  const round = deriveMeetingRound(meetingsInYear, session.meeting_key);

  const persistence =
    options.persist === false
      ? {
          enabled: false,
          telemetryUpsertedCount: 0,
          telemetryMatchedCount: 0,
          telemetryModifiedCount: 0,
          raceWeekendUpdated: false,
          sessionSummariesCount: 0,
        }
      : {
          enabled: true,
          ...(await persistSessionOutputs({
            session,
            meeting,
            round,
            telemetryEntries,
            bestSectorSummaries,
            stintSummaries,
            weatherSummary,
            teamRadioSummaries,
            tyreCompounds,
          })),
        };

  return {
    session: {
      sessionKey: session.session_key,
      meetingKey: session.meeting_key,
      sessionName: session.session_name,
      sessionType: session.session_type,
      year: session.year,
      circuit: session.circuit_short_name,
      driverCount: driverNumbers.length,
      lapCount: laps.length,
      stintCount: stints.length,
      weatherSampleCount: weather.length,
      teamRadioMessageCount: teamRadio.length,
      telemetryLapCount: telemetryEntries.length,
    },
    bestSectorSummaries,
    stintSummaries,
    weatherSummary,
    teamRadioSummaries,
    ghostLapComparison,
    persistence,
  };
}
