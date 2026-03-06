export interface ProcessedTelemetryPoint {
  date: string;
  elapsed_seconds: number;
  distance: number;
  speed: number | null;
  gear: number | null;
  throttle: number | null;
  brake: number | null;
  rpm: number | null;
  drs: number | null;
}

export interface LapTelemetryCacheEntry {
  driverNumber: number;
  lapNumber: number;
  lapDurationSeconds: number;
  sourceSampleCount: number;
  processedTelemetry: ProcessedTelemetryPoint[];
}

export interface DriverLapSummary {
  driverNumber: number;
  validLapCount: number;
  fastestLapNumber: number | null;
  fastestLapTime: number | null;
  bestSector1: number | null;
  bestSector2: number | null;
  bestSector3: number | null;
  theoreticalBestLap: number | null;
}

export interface StintSummary {
  driverNumber: number;
  stintNumber: number;
  compound: string;
  lapStart: number;
  lapEnd: number;
  lapCount: number;
  tyreAgeAtStart: number;
  averageLapTime: number | null;
  degradationSlope: number | null;
  lapTimes: number[];
}

export interface WeatherSummary {
  sampleCount: number;
  avgTrackTemp: number | null;
  avgAirTemp: number | null;
  avgHumidity: number | null;
  avgPressure: number | null;
  avgWindSpeed: number | null;
  dominantWindDirection: number | null;
  minTrackTemp: number | null;
  maxTrackTemp: number | null;
  rainfallSampleCount: number;
  rainy: boolean;
}

export interface NormalizedTeamRadioMessage {
  date: string;
  driverNumber: number;
  recordingUrl: string;
}

export interface TeamRadioSummary {
  driverNumber: number;
  messageCount: number;
  firstHeardAt: string | null;
  lastHeardAt: string | null;
  messages: NormalizedTeamRadioMessage[];
}

export interface GhostLapPoint {
  distance: number;
  primaryElapsedSeconds: number | null;
  secondaryElapsedSeconds: number | null;
  deltaSeconds: number | null;
  primarySpeed: number | null;
  secondarySpeed: number | null;
}

export interface GhostLapComparison {
  primaryDriverNumber: number;
  secondaryDriverNumber: number;
  primaryLapNumber: number;
  secondaryLapNumber: number;
  bucketSizeMeters: number;
  maxComparableDistance: number;
  points: GhostLapPoint[];
}

export interface SessionDatasetSummary {
  sessionKey: number;
  meetingKey: number;
  sessionName: string;
  sessionType: string;
  year: number;
  circuit: string;
  driverCount: number;
  lapCount: number;
  stintCount: number;
  weatherSampleCount: number;
  teamRadioMessageCount: number;
  telemetryLapCount: number;
}
