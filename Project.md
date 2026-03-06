Sector 4: F1 Intelligence Dashboard
Technical Specification & Architecture Document (v2026.1)

Project Overview:
Sector 4 is a modern, web-based Formula 1 telemetry and strategy dashboard. It acts as a "virtual pitwall," ingesting high-frequency, live-timing data from the OpenF1 API, processing it through Next.js server infrastructure, and utilizing Google's Gemini LLM to generate predictive modeling, strategy recommendations, and natural language technical analysis. The system utilizes a MongoDB "memory" architecture to evaluate and improve its own predictive accuracy across the 2026 F1 season.

1. Technology Stack

Framework: Next.js (App Router)

Utilizes React Server Components (RSC) to handle heavy data fetching and transformation securely on the server, ensuring massive telemetry payloads never crash the client's browser.

Database: MongoDB Atlas

Chosen for its document-oriented structure, perfect for storing nested telemetry arrays, race weekend context, and historical AI prediction logs.

LLM & AI Orchestration: Google Gemini API via Vercel AI SDK

Gemini's massive context window is used to parse JSON arrays of lap times and telemetry. Vercel AI SDK is used to stream the generated text and UI components directly to the frontend.

F1 Data Source: OpenF1 REST API

Provides unencrypted live and historical access to /car_data, /location, /team_radio, /stints, and /weather.

UI/Visualizations: Tailwind CSS + shadcn/ui + Recharts (or Tremor)

For building dark-mode, high-contrast, pitwall-style dashboards with responsive telemetry line charts and scatter plots.

2. The 2026 Technical Regulations Engine

Crucial context: To ensure the AI accurately analyzes the 2026 season, Sector 4’s data extraction layer must account for the new FIA technical regulations.

Active Aerodynamics Analysis: Since DRS has been replaced, the dashboard must monitor the car's aerodynamic state. Telemetry processing will flag Z-Mode (high-downforce cornering state) and X-Mode (low-drag straight-line state) deployment.

Power Unit "Clipping" Detection: With the 2026 engines relying on a 50/50 split between internal combustion (ICE) and electrical power (MGU-K), the battery drains faster on long straights. Sector 4 will calculate top-speed drop-offs at the end of straights to detect electrical "clipping."

Manual Override / Push-to-Pass: Tracking when drivers utilize the new manual electrical override system for overtaking or hot laps.

3. Core Features & API Data Flow
Feature 1: The "Memory-Backed" Quali Predictor

Data Ingestion: Fetches FP1, FP2, and FP3 /laps (filtered by softest tyre compound) and /weather (track temperature trends).

Data Processing: Next.js calculates theoretical optimal laps (combining a driver's best micro-sectors) and tyre warm-up deltas.

LLM Prompt: Passes the aggregated pace + the 2026 aero characteristics to Gemini to predict the Q3 order.

The MongoDB Loop (Memory): After Qualifying, the actual results are fetched. A script compares Gemini's prediction to reality, generating a "Retrospective Summary" (e.g., "I under-weighted Ferrari's X-Mode efficiency on the main straight"). This summary is saved to MongoDB and injected into the prompt for the next race weekend.

Feature 2: TruePace (Sandbagging Detector)

Data Ingestion: OpenF1 /car_data (RPM, speed, gear) during practice sessions.

Data Processing: Isolates top speeds at the exact speed-trap coordinates. Compares corner minimum speeds (which rely on mechanical grip/downforce) against straight-line speeds (which rely on engine modes).

Output: Generates a "TruePace Rating." If a team has immense cornering speed but unusually low top speed and early braking points, Gemini flags them for running heavy fuel loads or turned-down electrical deployment.

Feature 3: Pitwall Comms (Radio Sentiment Analysis)

Data Ingestion: OpenF1 /team_radio.

Data Processing: Next.js cron job pulls new radio transcripts every 5 minutes during a session.

LLM Prompt: Gemini analyzes the text for driver psychology and hidden car issues.

Output: Renders a "Driver Setup Confidence" gauge (0-100) and extracts key engineering complaints (e.g., "Complaining of severe MGU-K de-rate out of Turn 3").

Feature 4: The Overcut/Undercut Assistant

Data Ingestion: OpenF1 /stints and /laps.

Data Processing: Maps the lap times of a specific tyre compound to calculate the degradation slope (e.g., losing 0.12s per lap). Calculates average pit-lane time loss.

Output: An interactive chart showing crossover points. Gemini generates a plain-text strategy call: "Lando Norris must pit by Lap 22; beyond this, the hard tyre warm-up phase will allow Verstappen to successfully execute the undercut."

Feature 5: Ghost Lap Narrator

Data Ingestion: /car_data and /location for two selected drivers on their fastest laps.

Data Processing: Next.js aligns the two laps by track distance (not time). Calculates the exact delta at 100-meter intervals.

Output: Gemini reads the delta array and writes a human-readable lap breakdown, acting as a technical commentator (e.g., "Russell loses 2 tenths in the heavy braking zone of Turn 11, struggling with rear locking, but makes it up with superior traction through Turn 12.")

4. MongoDB Database Schema

You will need three primary collections to power the application and the AI's memory:

Collection 1: race_weekends

_id: Object ID

round: Number (e.g., 1 for Australia)

circuit: String ("Albert Park")

context: Object (Track layout type, tyre compounds brought by Pirelli)

weather_summary: Object (Average track/air temps)

Collection 2: predictions_memory

_id: Object ID

race_id: Ref -> race_weekends

session_type: String ("Qualifying" or "Race")

predicted_order: Array of Strings (Driver abbreviations)

actual_order: Array of Strings

accuracy_score: Float (Percentage of correct predictions)

ai_retrospective_notes: String (This is the crucial field queried by Gemini before the next race to "learn" from its mistakes).

Collection 3: telemetry_cache
(Used to store processed, down-sampled telemetry to avoid hitting OpenF1 rate limits).

session_key: String (e.g., "2026-AUS-FP1")

driver_number: Number

lap_number: Number

processed_telemetry: Array of Objects (Down-sampled speed, gear, throttle at 1Hz frequency).

5. Caching & Rate Limiting Strategy (Crucial)

Because F1 telemetry files are massive, Sector 4 must never fetch raw /car_data directly triggered by a user's page load.

Post-Session Processing: When an FP session ends, a Next.js Server Action is triggered automatically (via Vercel Cron).

Aggregation: The server pulls the gigabytes of raw data from OpenF1, calculates the averages, degradation curves, and TruePace metrics.

Storage: The lightweight, processed JSON summaries are saved directly to MongoDB.

Client Fetching: When a user opens Sector 4, the Next.js frontend fetches the fast, pre-processed summaries from MongoDB, resulting in sub-100ms load times and zero risk of OpenF1 rate limits.

6. Development Roadmap

Phase 1: The Plumbing (Weeks 1-2)

Initialize Next.js App Router and set up Tailwind/shadcn.

Connect to MongoDB Atlas using Mongoose or MongoDB Node Driver.

Build server actions to successfully query OpenF1 /sessions, /laps, and /stints endpoints.

Phase 2: Data Engineering (Weeks 3-4)

Write the data transformation logic: scripts to align telemetry arrays by track distance.

Implement the down-sampling algorithm to make payloads LLM-friendly.

Phase 3: The AI Integration (Weeks 5-6)

Integrate Vercel AI SDK and Google Gemini API.

Write the system prompts for the Ghost Lap Narrator and the Pitwall Comms Sentiment.

Build the MongoDB read/write loop for the Memory-Backed Predictor.

Phase 4: Dashboard UI (Weeks 7-8)

Build the Tremor/Recharts interactive graphs for tyre degradation and speed telemetry.

Finalize the dark-mode "Pitwall" aesthetic.