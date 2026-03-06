import mongoose, { Document, Schema } from "mongoose";

import type { DriverLapSummary, StintSummary, WeatherSummary } from "@/types/telemetry";

export interface IRaceWeekendContext {
  layoutType: string;
  tyreCompounds: string[];
  meetingName?: string;
  country?: string;
  location?: string;
}

export interface IRaceWeekendSessionSummary {
  session_key: number;
  session_name: string;
  session_type: string;
  date_start?: Date | string;
  date_end?: Date | string;
  telemetry_lap_count: number;
  weather_summary?: WeatherSummary;
  best_sector_summaries: DriverLapSummary[];
  stint_summaries: StintSummary[];
  team_radio_summaries: ITeamRadioSummary[];
}

export interface ITeamRadioMessage {
  date?: Date | string;
  driverNumber: number;
  recordingUrl: string;
}

export interface ITeamRadioSummary {
  driverNumber: number;
  messageCount: number;
  firstHeardAt?: Date | string | null;
  lastHeardAt?: Date | string | null;
  messages: ITeamRadioMessage[];
}

export interface IRaceWeekend extends Document {
  meeting_key: number;
  year: number;
  round: number;
  circuit: string;
  context: IRaceWeekendContext;
  weather_summary?: WeatherSummary;
  session_summaries: IRaceWeekendSessionSummary[];
}

const WeatherSummarySchema = new Schema<WeatherSummary>(
  {
    sampleCount: { type: Number, default: 0, required: true },
    avgTrackTemp: { type: Number },
    avgAirTemp: { type: Number },
    avgHumidity: { type: Number },
    avgPressure: { type: Number },
    avgWindSpeed: { type: Number },
    dominantWindDirection: { type: Number },
    minTrackTemp: { type: Number },
    maxTrackTemp: { type: Number },
    rainfallSampleCount: { type: Number, default: 0, required: true },
    rainy: { type: Boolean, default: false, required: true },
  },
  {
    _id: false,
  },
);

const DriverLapSummarySchema = new Schema<DriverLapSummary>(
  {
    driverNumber: { type: Number, required: true },
    validLapCount: { type: Number, required: true, default: 0 },
    fastestLapNumber: { type: Number },
    fastestLapTime: { type: Number },
    bestSector1: { type: Number },
    bestSector2: { type: Number },
    bestSector3: { type: Number },
    theoreticalBestLap: { type: Number },
  },
  {
    _id: false,
  },
);

const StintSummarySchema = new Schema<StintSummary>(
  {
    driverNumber: { type: Number, required: true },
    stintNumber: { type: Number, required: true },
    compound: { type: String, required: true, trim: true },
    lapStart: { type: Number, required: true },
    lapEnd: { type: Number, required: true },
    lapCount: { type: Number, required: true },
    tyreAgeAtStart: { type: Number, required: true },
    averageLapTime: { type: Number },
    degradationSlope: { type: Number },
    lapTimes: {
      type: [{ type: Number }],
      default: [],
      required: true,
    },
  },
  {
    _id: false,
  },
);

const TeamRadioMessageSchema = new Schema<ITeamRadioMessage>(
  {
    date: { type: Date },
    driverNumber: { type: Number, required: true },
    recordingUrl: { type: String, required: true, trim: true },
  },
  {
    _id: false,
  },
);

const TeamRadioSummarySchema = new Schema<ITeamRadioSummary>(
  {
    driverNumber: { type: Number, required: true },
    messageCount: { type: Number, required: true, default: 0 },
    firstHeardAt: { type: Date },
    lastHeardAt: { type: Date },
    messages: {
      type: [TeamRadioMessageSchema],
      default: [],
      required: true,
    },
  },
  {
    _id: false,
  },
);

const RaceWeekendSessionSummarySchema = new Schema<IRaceWeekendSessionSummary>(
  {
    session_key: { type: Number, required: true },
    session_name: { type: String, required: true, trim: true },
    session_type: { type: String, required: true, trim: true },
    date_start: { type: Date },
    date_end: { type: Date },
    telemetry_lap_count: { type: Number, required: true, default: 0 },
    weather_summary: { type: WeatherSummarySchema },
    best_sector_summaries: {
      type: [DriverLapSummarySchema],
      default: [],
      required: true,
    },
    stint_summaries: {
      type: [StintSummarySchema],
      default: [],
      required: true,
    },
    team_radio_summaries: {
      type: [TeamRadioSummarySchema],
      default: [],
      required: true,
    },
  },
  {
    _id: false,
  },
);

const RaceWeekendSchema = new Schema<IRaceWeekend>(
  {
    meeting_key: { type: Number, required: true, index: true, unique: true },
    year: { type: Number, required: true, index: true },
    round: { type: Number, required: true, index: true },
    circuit: { type: String, required: true, trim: true },
    context: {
      layoutType: { type: String, required: true, trim: true },
      tyreCompounds: {
        type: [{ type: String, trim: true }],
        default: [],
        required: true,
      },
      meetingName: { type: String, trim: true },
      country: { type: String, trim: true },
      location: { type: String, trim: true },
    },
    weather_summary: { type: WeatherSummarySchema },
    session_summaries: {
      type: [RaceWeekendSessionSummarySchema],
      default: [],
      required: true,
    },
  },
  {
    collection: "race_weekends",
    timestamps: true,
  },
);

RaceWeekendSchema.index({ year: 1, round: 1 });

const RaceWeekend =
  mongoose.models.RaceWeekend || mongoose.model<IRaceWeekend>("RaceWeekend", RaceWeekendSchema);

export default RaceWeekend;
