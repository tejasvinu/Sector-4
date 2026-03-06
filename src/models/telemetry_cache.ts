import mongoose, { Document, Schema } from "mongoose";

import type { ProcessedTelemetryPoint } from "@/types/telemetry";

export interface IProcessedTelemetryPoint extends Omit<ProcessedTelemetryPoint, "date"> {
  date?: Date | string;
}

export interface ITelemetryCache extends Document {
  session_key: string;
  meeting_key?: number;
  session_name?: string;
  driver_number: number;
  lap_number: number;
  lap_duration_seconds?: number;
  source_sample_count?: number;
  processed_telemetry: IProcessedTelemetryPoint[];
}

const ProcessedTelemetryPointSchema = new Schema<IProcessedTelemetryPoint>(
  {
    date: { type: Date },
    elapsed_seconds: { type: Number },
    distance: { type: Number },
    speed: { type: Number },
    gear: { type: Number },
    throttle: { type: Number },
    brake: { type: Number },
    rpm: { type: Number },
    drs: { type: Number },
  },
  {
    _id: false,
  },
);

const TelemetryCacheSchema = new Schema<ITelemetryCache>(
  {
    session_key: {
      type: String,
      required: true,
      trim: true,
    },
    meeting_key: {
      type: Number,
    },
    session_name: {
      type: String,
      trim: true,
    },
    driver_number: {
      type: Number,
      required: true,
    },
    lap_number: {
      type: Number,
      required: true,
    },
    lap_duration_seconds: {
      type: Number,
    },
    source_sample_count: {
      type: Number,
      min: 0,
    },
    processed_telemetry: {
      type: [ProcessedTelemetryPointSchema],
      default: [],
      required: true,
    },
  },
  {
    collection: "telemetry_cache",
    timestamps: true,
  },
);

TelemetryCacheSchema.index(
  {
    session_key: 1,
    driver_number: 1,
    lap_number: 1,
  },
  { unique: true },
);

const TelemetryCache =
  mongoose.models.TelemetryCache || mongoose.model<ITelemetryCache>("TelemetryCache", TelemetryCacheSchema);

export default TelemetryCache;
