import "server-only";

import type {
  OpenF1CarDataPoint,
  OpenF1Lap,
  OpenF1LocationPoint,
  OpenF1Stint,
  OpenF1TeamRadioMessage,
  OpenF1Weather,
} from "@/types/openf1";
import type {
  DriverLapSummary,
  GhostLapComparison,
  GhostLapPoint,
  LapTelemetryCacheEntry,
  NormalizedTeamRadioMessage,
  ProcessedTelemetryPoint,
  StintSummary,
  TeamRadioSummary,
  WeatherSummary,
} from "@/types/telemetry";

const LAP_WINDOW_PADDING_MS = 250;
const DEFAULT_GHOST_LAP_BUCKET_SIZE_METERS = 100;

type DriverBucket<T extends { driver_number: number }> = Map<number, T[]>;

interface LocationSample {
  date: string;
  timestampMs: number;
  x: number | null;
  y: number | null;
  z: number | null;
}

interface MergedTelemetryPoint {
  date: string;
  timestampMs: number;
  speed: number | null;
  gear: number | null;
  throttle: number | null;
  brake: number | null;
  rpm: number | null;
  drs: number | null;
  x: number | null;
  y: number | null;
  z: number | null;
  coordinateDistance: number;
  speedDistance: number;
}

interface RawDistanceSample {
  elapsedSeconds: number;
  distanceMeters: number;
  speed: number | null;
}

interface NormalizedCarDataPoint {
  date: string;
  timestampMs: number;
  speed: number | null;
  gear: number | null;
  throttle: number | null;
  brake: number | null;
  rpm: number | null;
  drs: number | null;
}

function toFiniteNumber(value: number | null | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function toTimestamp(date: string) {
  const timestampMs = Date.parse(date);
  return Number.isNaN(timestampMs) ? null : timestampMs;
}

function roundTo(value: number, decimals = 3) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function mean(values: Array<number | null | undefined>) {
  const validValues = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value));

  if (validValues.length === 0) {
    return null;
  }

  return validValues.reduce((sum, value) => sum + value, 0) / validValues.length;
}

function minimum(values: Array<number | null | undefined>) {
  const validValues = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  return validValues.length > 0 ? Math.min(...validValues) : null;
}

function maximum(values: Array<number | null | undefined>) {
  const validValues = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  return validValues.length > 0 ? Math.max(...validValues) : null;
}

function buildDriverBuckets<T extends { driver_number: number }>(items: T[]): DriverBucket<T> {
  const buckets = new Map<number, T[]>();

  for (const item of items) {
    const existing = buckets.get(item.driver_number);

    if (existing) {
      existing.push(item);
      continue;
    }

    buckets.set(item.driver_number, [item]);
  }

  return buckets;
}

function sortByLapNumber(laps: OpenF1Lap[]) {
  return [...laps].sort((left, right) => left.lap_number - right.lap_number);
}

function sortByDate<T extends { date: string }>(items: T[]) {
  return [...items].sort((left, right) => {
    const leftTimestamp = toTimestamp(left.date) ?? 0;
    const rightTimestamp = toTimestamp(right.date) ?? 0;
    return leftTimestamp - rightTimestamp;
  });
}

function isLapWindowAvailable(
  lap: OpenF1Lap,
): lap is OpenF1Lap & { date_start: string; lap_duration: number } {
  return typeof lap.date_start === "string" && typeof lap.lap_duration === "number" && Number.isFinite(lap.lap_duration);
}

function isCompetitiveLap(
  lap: OpenF1Lap,
): lap is OpenF1Lap & { date_start: string; lap_duration: number } {
  return isLapWindowAvailable(lap) && !lap.is_pit_out_lap;
}

function calculateCoordinateSegmentDistance(previous: MergedTelemetryPoint, current: MergedTelemetryPoint) {
  if (
    previous.x === null ||
    previous.y === null ||
    previous.z === null ||
    current.x === null ||
    current.y === null ||
    current.z === null
  ) {
    return null;
  }

  const deltaX = current.x - previous.x;
  const deltaY = current.y - previous.y;
  const deltaZ = current.z - previous.z;

  return Math.sqrt(deltaX ** 2 + deltaY ** 2 + deltaZ ** 2);
}

function calculateSpeedSegmentDistance(previous: MergedTelemetryPoint, current: MergedTelemetryPoint) {
  const elapsedSeconds = (current.timestampMs - previous.timestampMs) / 1000;

  if (elapsedSeconds <= 0) {
    return 0;
  }

  const previousSpeed = previous.speed ?? current.speed;
  const currentSpeed = current.speed ?? previous.speed;

  if (previousSpeed === null || currentSpeed === null) {
    return 0;
  }

  const averageSpeedMetersPerSecond = (previousSpeed + currentSpeed) / 2 / 3.6;
  return averageSpeedMetersPerSecond * elapsedSeconds;
}

function normalizeLocationSamples(locationPoints: OpenF1LocationPoint[]) {
  return sortByDate(locationPoints)
    .map((point): LocationSample | null => {
      const timestampMs = toTimestamp(point.date);

      if (timestampMs === null) {
        return null;
      }

      return {
        date: point.date,
        timestampMs,
        x: toFiniteNumber(point.x),
        y: toFiniteNumber(point.y),
        z: toFiniteNumber(point.z),
      };
    })
    .filter((point): point is LocationSample => point !== null);
}

function mergeCarDataWithLocation(
  carDataPoints: OpenF1CarDataPoint[],
  locationPoints: OpenF1LocationPoint[],
) {
  const sortedCarData = sortByDate(carDataPoints)
    .map((point): NormalizedCarDataPoint | null => {
      const timestampMs = toTimestamp(point.date);

      if (timestampMs === null) {
        return null;
      }

      return {
        date: point.date,
        timestampMs,
        speed: toFiniteNumber(point.speed),
        gear: toFiniteNumber(point.n_gear),
        throttle: toFiniteNumber(point.throttle),
        brake: toFiniteNumber(point.brake),
        rpm: toFiniteNumber(point.rpm),
        drs: toFiniteNumber(point.drs),
      };
    })
    .filter((point): point is NormalizedCarDataPoint => point !== null);

  if (sortedCarData.length === 0) {
    return [] as MergedTelemetryPoint[];
  }

  const sortedLocationSamples = normalizeLocationSamples(locationPoints);
  const merged: MergedTelemetryPoint[] = [];
  let locationIndex = 0;

  for (const point of sortedCarData) {
    while (
      locationIndex + 1 < sortedLocationSamples.length &&
      Math.abs(sortedLocationSamples[locationIndex + 1].timestampMs - point.timestampMs) <=
        Math.abs(sortedLocationSamples[locationIndex].timestampMs - point.timestampMs)
    ) {
      locationIndex += 1;
    }

    const nearestLocation = sortedLocationSamples[locationIndex] ?? null;
    const previousPoint = merged[merged.length - 1];
    const currentPoint: MergedTelemetryPoint = {
      date: point.date,
      timestampMs: point.timestampMs,
      speed: point.speed,
      gear: point.gear,
      throttle: point.throttle,
      brake: point.brake,
      rpm: point.rpm,
      drs: point.drs,
      x: nearestLocation?.x ?? null,
      y: nearestLocation?.y ?? null,
      z: nearestLocation?.z ?? null,
      coordinateDistance: previousPoint?.coordinateDistance ?? 0,
      speedDistance: previousPoint?.speedDistance ?? 0,
    };

    if (previousPoint) {
      const coordinateSegmentDistance = calculateCoordinateSegmentDistance(previousPoint, currentPoint);
      currentPoint.coordinateDistance += Math.max(coordinateSegmentDistance ?? 0, 0);
      currentPoint.speedDistance += Math.max(calculateSpeedSegmentDistance(previousPoint, currentPoint), 0);
    }

    merged.push(currentPoint);
  }

  return merged;
}

function calculateLapWindow(lap: OpenF1Lap) {
  if (!isLapWindowAvailable(lap)) {
    return null;
  }

  const startMs = toTimestamp(lap.date_start);

  if (startMs === null) {
    return null;
  }

  return {
    startMs,
    endMs: startMs + lap.lap_duration * 1000,
  };
}

function sliceMergedTelemetryToLapWindow(mergedTelemetry: MergedTelemetryPoint[], lap: OpenF1Lap) {
  const window = calculateLapWindow(lap);

  if (!window) {
    return [] as MergedTelemetryPoint[];
  }

  return mergedTelemetry.filter(
    (point) =>
      point.timestampMs >= window.startMs - LAP_WINDOW_PADDING_MS &&
      point.timestampMs <= window.endMs + LAP_WINDOW_PADDING_MS,
  );
}

function buildRawDistanceSamples(lapTelemetry: MergedTelemetryPoint[], lapStartMs: number) {
  if (lapTelemetry.length === 0) {
    return [] as RawDistanceSample[];
  }

  const firstPoint = lapTelemetry[0];
  const lastPoint = lapTelemetry[lapTelemetry.length - 1];
  const coordinateSpan = Math.max(lastPoint.coordinateDistance - firstPoint.coordinateDistance, 0);
  const speedSpan = Math.max(lastPoint.speedDistance - firstPoint.speedDistance, 0);
  const lapDistanceMeters = speedSpan > 0 ? speedSpan : coordinateSpan;

  return lapTelemetry.map((point) => {
    const coordinateProgress =
      coordinateSpan > 0 ? (point.coordinateDistance - firstPoint.coordinateDistance) / coordinateSpan : null;
    const speedProgress = speedSpan > 0 ? (point.speedDistance - firstPoint.speedDistance) / speedSpan : null;

    let distanceMeters = 0;

    if (coordinateProgress !== null && lapDistanceMeters > 0) {
      distanceMeters = coordinateProgress * lapDistanceMeters;
    } else if (speedProgress !== null && lapDistanceMeters > 0) {
      distanceMeters = speedProgress * lapDistanceMeters;
    }

    return {
      elapsedSeconds: Math.max((point.timestampMs - lapStartMs) / 1000, 0),
      distanceMeters: Math.max(distanceMeters, 0),
      speed: point.speed,
    };
  });
}

function downsampleLapTelemetry(lap: OpenF1Lap, lapTelemetry: MergedTelemetryPoint[]) {
  const window = calculateLapWindow(lap);

  if (!window || lapTelemetry.length === 0 || lap.lap_duration === null) {
    return null;
  }

  const rawDistanceSamples = buildRawDistanceSamples(lapTelemetry, window.startMs);
  const buckets = new Map<number, { point: MergedTelemetryPoint; raw: RawDistanceSample }>();

  for (let index = 0; index < lapTelemetry.length; index += 1) {
    const rawSample = rawDistanceSamples[index];
    const bucket = Math.floor(rawSample.elapsedSeconds);
    buckets.set(bucket, { point: lapTelemetry[index], raw: rawSample });
  }

  const processedTelemetry = [...buckets.values()]
    .sort((left, right) => left.raw.elapsedSeconds - right.raw.elapsedSeconds)
    .map(({ point, raw }): ProcessedTelemetryPoint => ({
      date: point.date,
      elapsed_seconds: roundTo(raw.elapsedSeconds, 3),
      distance: roundTo(raw.distanceMeters, 3),
      speed: point.speed,
      gear: point.gear,
      throttle: point.throttle,
      brake: point.brake,
      rpm: point.rpm,
      drs: point.drs,
    }));

  return {
    lapDurationSeconds: roundTo(lap.lap_duration, 3),
    sourceSampleCount: lapTelemetry.length,
    processedTelemetry,
  };
}

function calculateTheoreticalBestLap(summary: Pick<DriverLapSummary, "bestSector1" | "bestSector2" | "bestSector3">) {
  if (summary.bestSector1 === null || summary.bestSector2 === null || summary.bestSector3 === null) {
    return null;
  }

  return roundTo(summary.bestSector1 + summary.bestSector2 + summary.bestSector3, 3);
}

function calculateLinearRegressionSlope(values: number[]) {
  if (values.length < 2) {
    return null;
  }

  const n = values.length;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  for (let index = 0; index < values.length; index += 1) {
    const x = index;
    const y = values[index];

    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumXX += x * x;
  }

  const denominator = n * sumXX - sumX ** 2;

  if (denominator === 0) {
    return null;
  }

  return (n * sumXY - sumX * sumY) / denominator;
}

function interpolateLapPoint(points: ProcessedTelemetryPoint[], targetDistance: number) {
  if (points.length === 0) {
    return null;
  }

  const normalizedPoints = [...points].sort((left, right) => left.distance - right.distance);
  const firstPoint = normalizedPoints[0];
  const lastPoint = normalizedPoints[normalizedPoints.length - 1];

  if (targetDistance < firstPoint.distance || targetDistance > lastPoint.distance) {
    return null;
  }

  for (let index = 0; index < normalizedPoints.length; index += 1) {
    const currentPoint = normalizedPoints[index];

    if (currentPoint.distance === targetDistance) {
      return {
        elapsedSeconds: currentPoint.elapsed_seconds,
        speed: currentPoint.speed,
      };
    }

    const nextPoint = normalizedPoints[index + 1];

    if (!nextPoint) {
      break;
    }

    if (currentPoint.distance <= targetDistance && targetDistance <= nextPoint.distance) {
      const distanceSpan = nextPoint.distance - currentPoint.distance;

      if (distanceSpan === 0) {
        return {
          elapsedSeconds: currentPoint.elapsed_seconds,
          speed: currentPoint.speed,
        };
      }

      const ratio = (targetDistance - currentPoint.distance) / distanceSpan;
      const currentSpeed = currentPoint.speed ?? nextPoint.speed;
      const nextSpeed = nextPoint.speed ?? currentPoint.speed;

      return {
        elapsedSeconds: roundTo(
          currentPoint.elapsed_seconds + (nextPoint.elapsed_seconds - currentPoint.elapsed_seconds) * ratio,
          3,
        ),
        speed:
          currentSpeed === null || nextSpeed === null
            ? currentSpeed ?? nextSpeed ?? null
            : roundTo(currentSpeed + (nextSpeed - currentSpeed) * ratio, 3),
      };
    }
  }

  return null;
}

export function summarizeDriverLaps(laps: OpenF1Lap[]) {
  const summaries: DriverLapSummary[] = [];
  const lapsByDriver = buildDriverBuckets(laps);

  for (const [driverNumber, driverLaps] of lapsByDriver) {
    const competitiveLaps = driverLaps.filter(isCompetitiveLap);
    const bestSector1 = minimum(competitiveLaps.map((lap) => lap.duration_sector_1));
    const bestSector2 = minimum(competitiveLaps.map((lap) => lap.duration_sector_2));
    const bestSector3 = minimum(competitiveLaps.map((lap) => lap.duration_sector_3));
    const fastestLap = competitiveLaps.reduce<OpenF1Lap | null>((fastest, lap) => {
      if (lap.lap_duration === null) {
        return fastest;
      }

      if (!fastest || fastest.lap_duration === null || lap.lap_duration < fastest.lap_duration) {
        return lap;
      }

      return fastest;
    }, null);

    const summary: DriverLapSummary = {
      driverNumber,
      validLapCount: competitiveLaps.length,
      fastestLapNumber: fastestLap?.lap_number ?? null,
      fastestLapTime:
        typeof fastestLap?.lap_duration === "number" ? roundTo(fastestLap.lap_duration, 3) : null,
      bestSector1: bestSector1 === null ? null : roundTo(bestSector1, 3),
      bestSector2: bestSector2 === null ? null : roundTo(bestSector2, 3),
      bestSector3: bestSector3 === null ? null : roundTo(bestSector3, 3),
      theoreticalBestLap: null,
    };

    summary.theoreticalBestLap = calculateTheoreticalBestLap(summary);
    summaries.push(summary);
  }

  return summaries.sort((left, right) => left.driverNumber - right.driverNumber);
}

export function summarizeStints(laps: OpenF1Lap[], stints: OpenF1Stint[]) {
  const summaries: StintSummary[] = [];
  const competitiveLapsByDriver = new Map<number, OpenF1Lap[]>();

  for (const [driverNumber, driverLaps] of buildDriverBuckets(laps)) {
    competitiveLapsByDriver.set(driverNumber, sortByLapNumber(driverLaps.filter(isCompetitiveLap)));
  }

  for (const stint of [...stints].sort((left, right) => {
    if (left.driver_number !== right.driver_number) {
      return left.driver_number - right.driver_number;
    }

    return left.stint_number - right.stint_number;
  })) {
    const driverLaps = competitiveLapsByDriver.get(stint.driver_number) ?? [];
    const lapTimes = driverLaps
      .filter((lap) => lap.lap_number >= stint.lap_start && lap.lap_number <= stint.lap_end)
      .map((lap) => lap.lap_duration)
      .filter((lapDuration): lapDuration is number => typeof lapDuration === "number" && Number.isFinite(lapDuration));
    const degradationSlope = calculateLinearRegressionSlope(lapTimes);

    summaries.push({
      driverNumber: stint.driver_number,
      stintNumber: stint.stint_number,
      compound: stint.compound,
      lapStart: stint.lap_start,
      lapEnd: stint.lap_end,
      lapCount: Math.max(stint.lap_end - stint.lap_start + 1, 0),
      tyreAgeAtStart: stint.tyre_age_at_start,
      averageLapTime:
        lapTimes.length > 0 ? roundTo(lapTimes.reduce((sum, lapTime) => sum + lapTime, 0) / lapTimes.length, 3) : null,
      degradationSlope: degradationSlope === null ? null : roundTo(degradationSlope, 4),
      lapTimes: lapTimes.map((lapTime) => roundTo(lapTime, 3)),
    });
  }

  return summaries;
}

export function summarizeWeather(weatherSamples: OpenF1Weather[]): WeatherSummary {
  const sortedSamples = sortByDate(weatherSamples);
  const windComponents = sortedSamples.reduce(
    (accumulator, sample) => {
      const windDirection = toFiniteNumber(sample.wind_direction);
      const windSpeed = toFiniteNumber(sample.wind_speed);

      if (windDirection === null) {
        return accumulator;
      }

      const magnitude = windSpeed ?? 1;
      const radians = (windDirection * Math.PI) / 180;

      return {
        x: accumulator.x + Math.cos(radians) * magnitude,
        y: accumulator.y + Math.sin(radians) * magnitude,
      };
    },
    { x: 0, y: 0 },
  );

  const dominantWindDirection =
    windComponents.x === 0 && windComponents.y === 0
      ? null
      : Math.round((((Math.atan2(windComponents.y, windComponents.x) * 180) / Math.PI) + 360) % 360);

  return {
    sampleCount: sortedSamples.length,
    avgTrackTemp: mean(sortedSamples.map((sample) => sample.track_temperature)),
    avgAirTemp: mean(sortedSamples.map((sample) => sample.air_temperature)),
    avgHumidity: mean(sortedSamples.map((sample) => sample.humidity)),
    avgPressure: mean(sortedSamples.map((sample) => sample.pressure)),
    avgWindSpeed: mean(sortedSamples.map((sample) => sample.wind_speed)),
    dominantWindDirection,
    minTrackTemp: minimum(sortedSamples.map((sample) => sample.track_temperature)),
    maxTrackTemp: maximum(sortedSamples.map((sample) => sample.track_temperature)),
    rainfallSampleCount: sortedSamples.filter((sample) => (sample.rainfall ?? 0) > 0).length,
    rainy: sortedSamples.some((sample) => (sample.rainfall ?? 0) > 0),
  };
}

export function normalizeTeamRadioMessages(messages: OpenF1TeamRadioMessage[]) {
  // OpenF1 currently exposes recording URLs rather than transcript text.
  return sortByDate(messages).map<NormalizedTeamRadioMessage>((message) => ({
    date: message.date,
    driverNumber: message.driver_number,
    recordingUrl: message.recording_url,
  }));
}

export function summarizeTeamRadio(messages: OpenF1TeamRadioMessage[]) {
  const summaries: TeamRadioSummary[] = [];
  const messagesByDriver = buildDriverBuckets(messages);

  for (const [driverNumber, driverMessages] of messagesByDriver) {
    const normalizedMessages = normalizeTeamRadioMessages(driverMessages);

    summaries.push({
      driverNumber,
      messageCount: normalizedMessages.length,
      firstHeardAt: normalizedMessages[0]?.date ?? null,
      lastHeardAt: normalizedMessages[normalizedMessages.length - 1]?.date ?? null,
      messages: normalizedMessages,
    });
  }

  return summaries.sort((left, right) => left.driverNumber - right.driverNumber);
}

export function buildLapTelemetryCacheEntries(args: {
  laps: OpenF1Lap[];
  carDataByDriver: Map<number, OpenF1CarDataPoint[]>;
  locationByDriver: Map<number, OpenF1LocationPoint[]>;
}) {
  const entries: LapTelemetryCacheEntry[] = [];
  const lapsByDriver = buildDriverBuckets(args.laps);

  for (const [driverNumber, driverLaps] of lapsByDriver) {
    const mergedTelemetry = mergeCarDataWithLocation(
      args.carDataByDriver.get(driverNumber) ?? [],
      args.locationByDriver.get(driverNumber) ?? [],
    );

    if (mergedTelemetry.length === 0) {
      continue;
    }

    for (const lap of sortByLapNumber(driverLaps.filter(isLapWindowAvailable))) {
      const slicedTelemetry = sliceMergedTelemetryToLapWindow(mergedTelemetry, lap);
      const processedLap = downsampleLapTelemetry(lap, slicedTelemetry);

      if (!processedLap) {
        continue;
      }

      entries.push({
        driverNumber,
        lapNumber: lap.lap_number,
        lapDurationSeconds: processedLap.lapDurationSeconds,
        sourceSampleCount: processedLap.sourceSampleCount,
        processedTelemetry: processedLap.processedTelemetry,
      });
    }
  }

  return entries.sort((left, right) => {
    if (left.driverNumber !== right.driverNumber) {
      return left.driverNumber - right.driverNumber;
    }

    return left.lapNumber - right.lapNumber;
  });
}

export function buildGhostLapComparison(
  primaryLap: LapTelemetryCacheEntry,
  secondaryLap: LapTelemetryCacheEntry,
  bucketSizeMeters = DEFAULT_GHOST_LAP_BUCKET_SIZE_METERS,
): GhostLapComparison | null {
  if (primaryLap.processedTelemetry.length === 0 || secondaryLap.processedTelemetry.length === 0) {
    return null;
  }

  const primaryMaxDistance = primaryLap.processedTelemetry[primaryLap.processedTelemetry.length - 1]?.distance ?? 0;
  const secondaryMaxDistance =
    secondaryLap.processedTelemetry[secondaryLap.processedTelemetry.length - 1]?.distance ?? 0;
  const maxComparableDistance = Math.min(primaryMaxDistance, secondaryMaxDistance);

  if (maxComparableDistance <= 0) {
    return null;
  }

  const points: GhostLapPoint[] = [];

  for (let distance = 0; distance <= maxComparableDistance; distance += bucketSizeMeters) {
    const primaryPoint = interpolateLapPoint(primaryLap.processedTelemetry, distance);
    const secondaryPoint = interpolateLapPoint(secondaryLap.processedTelemetry, distance);

    points.push({
      distance: roundTo(distance, 3),
      primaryElapsedSeconds: primaryPoint?.elapsedSeconds ?? null,
      secondaryElapsedSeconds: secondaryPoint?.elapsedSeconds ?? null,
      deltaSeconds:
        primaryPoint?.elapsedSeconds !== undefined && secondaryPoint?.elapsedSeconds !== undefined
          ? roundTo(primaryPoint.elapsedSeconds - secondaryPoint.elapsedSeconds, 3)
          : null,
      primarySpeed: primaryPoint?.speed ?? null,
      secondarySpeed: secondaryPoint?.speed ?? null,
    });
  }

  if (points[points.length - 1]?.distance !== roundTo(maxComparableDistance, 3)) {
    const primaryPoint = interpolateLapPoint(primaryLap.processedTelemetry, maxComparableDistance);
    const secondaryPoint = interpolateLapPoint(secondaryLap.processedTelemetry, maxComparableDistance);

    points.push({
      distance: roundTo(maxComparableDistance, 3),
      primaryElapsedSeconds: primaryPoint?.elapsedSeconds ?? null,
      secondaryElapsedSeconds: secondaryPoint?.elapsedSeconds ?? null,
      deltaSeconds:
        primaryPoint?.elapsedSeconds !== undefined && secondaryPoint?.elapsedSeconds !== undefined
          ? roundTo(primaryPoint.elapsedSeconds - secondaryPoint.elapsedSeconds, 3)
          : null,
      primarySpeed: primaryPoint?.speed ?? null,
      secondarySpeed: secondaryPoint?.speed ?? null,
    });
  }

  return {
    primaryDriverNumber: primaryLap.driverNumber,
    secondaryDriverNumber: secondaryLap.driverNumber,
    primaryLapNumber: primaryLap.lapNumber,
    secondaryLapNumber: secondaryLap.lapNumber,
    bucketSizeMeters,
    maxComparableDistance: roundTo(maxComparableDistance, 3),
    points,
  };
}
