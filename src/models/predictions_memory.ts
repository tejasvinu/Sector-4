import mongoose, { Document, Schema, Types } from "mongoose";

export interface IPredictionsMemory extends Document {
  race_id: Types.ObjectId;
  session_type: string;
  predicted_order: string[];
  actual_order: string[];
  accuracy_score?: number;
  ai_retrospective_notes?: string;
}

const PredictionsMemorySchema = new Schema<IPredictionsMemory>(
  {
    race_id: {
      type: Schema.Types.ObjectId,
      ref: "RaceWeekend",
      required: true,
      index: true,
    },
    session_type: {
      type: String,
      required: true,
      trim: true,
    },
    predicted_order: {
      type: [{ type: String, trim: true }],
      default: [],
      required: true,
    },
    actual_order: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    accuracy_score: {
      type: Number,
      min: 0,
      max: 1,
    },
    ai_retrospective_notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    collection: "predictions_memory",
    timestamps: true,
  },
);

PredictionsMemorySchema.index({ race_id: 1, session_type: 1 }, { unique: true });

const PredictionsMemory =
  mongoose.models.PredictionsMemory ||
  mongoose.model<IPredictionsMemory>("PredictionsMemory", PredictionsMemorySchema);

export default PredictionsMemory;
