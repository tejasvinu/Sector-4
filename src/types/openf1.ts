export type OpenF1Scalar = string | number | boolean;

export type OpenF1QueryValue = OpenF1Scalar | null | undefined;

export type OpenF1Query = Record<string, OpenF1QueryValue | OpenF1QueryValue[]>;

export interface OpenF1Meeting {
  circuit_info_url?: string;
  circuit_image?: string;
  circuit_key: number;
  circuit_short_name: string;
  circuit_type?: string;
  country_code: string;
  country_flag?: string;
  country_key: number;
  country_name: string;
  date_end: string;
  date_start: string;
  gmt_offset: string;
  location: string;
  meeting_key: number;
  meeting_name: string;
  meeting_official_name?: string;
  year: number;
}

export interface OpenF1Session {
  circuit_key: number;
  circuit_short_name: string;
  country_code: string;
  country_key: number;
  country_name: string;
  date_end: string;
  date_start: string;
  gmt_offset: string;
  location: string;
  meeting_key: number;
  session_key: number;
  session_name: string;
  session_type: string;
  year: number;
}

export interface OpenF1Lap {
  date_start: string;
  driver_number: number;
  duration_sector_1: number | null;
  duration_sector_2: number | null;
  duration_sector_3: number | null;
  i1_speed?: number | null;
  i2_speed?: number | null;
  is_pit_out_lap: boolean;
  lap_duration: number | null;
  lap_number: number;
  meeting_key: number;
  segments_sector_1?: number[];
  segments_sector_2?: number[];
  segments_sector_3?: number[];
  session_key: number;
  st_speed?: number | null;
}

export interface OpenF1Stint {
  compound: string;
  driver_number: number;
  lap_end: number;
  lap_start: number;
  meeting_key: number;
  session_key: number;
  stint_number: number;
  tyre_age_at_start: number;
}

export interface OpenF1CarDataPoint {
  brake: number;
  date: string;
  driver_number: number;
  drs?: number | null;
  meeting_key: number;
  n_gear?: number | null;
  rpm?: number | null;
  session_key: number;
  speed?: number | null;
  throttle?: number | null;
}

export interface OpenF1LocationPoint {
  date: string;
  driver_number: number;
  meeting_key: number;
  session_key: number;
  x?: number | null;
  y?: number | null;
  z?: number | null;
}

export interface OpenF1Weather {
  air_temperature?: number | null;
  date: string;
  humidity?: number | null;
  meeting_key: number;
  pressure?: number | null;
  rainfall?: number | null;
  session_key: number;
  track_temperature?: number | null;
  wind_direction?: number | null;
  wind_speed?: number | null;
}

export interface OpenF1TeamRadioMessage {
  date: string;
  driver_number: number;
  meeting_key: number;
  recording_url: string;
  session_key: number;
}
