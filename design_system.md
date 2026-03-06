# Sector 4 — Design System & Implementation Plan

> Version 1.0 · Final Iteration Post-Prototype

---

## 1. Design Philosophy

Sector 4's visual identity sits at the intersection of **Swiss International Typographic Style** and **kinetic brutalism**, optimized for dense data environments. The aesthetic conveys engineering precision, not decoration — every visual element serves an informational purpose.

> [!IMPORTANT]
> Readability and legibility are the **non-negotiable foundation**. No design decision may compromise the ability to scan data at speed. If a heading looks impressive but forces the user to squint, it fails.

### 1.1 Design Pillars

| Pillar | Principle | Implementation |
|--------|-----------|----------------|
| **Precision** | Every pixel earns its place | No decorative gradients. Borders at 1px. Spacing follows an 8px grid |
| **Density** | Data-rich, not data-cluttered | Split-panel layouts. Compact metric stacks. Tabbed views over pagination |
| **Kinetics** | Motion communicates state | Marquee ticker for live data. Pulse dot for connection status. Smooth tab transitions |
| **Duality** | Dark & light, same identity | Rose accent stays consistent. Typography hierarchy doesn't change across themes |

### 1.2 Inspirations

- **Awwwards**: [antavo.com](https://www.awwwards.com/sites/antavo), [linear.app](https://linear.app) — clean density
- **F1 Broadcast Graphics**: The timing tower's condensed type + color-coded compounds
- **Swiss Design**: Josef Müller-Brockmann's grid systems — mathematical spacing, no ornament

---

## 2. Typography — Strict Rules

### 2.1 Font Stack

```
Display:   Bebas Neue (condensed, uppercase only)
Body:      Outfit (geometric sans, optimized for screens)
Mono:      JetBrains Mono (data, labels, code)
```

### 2.2 Usage Rules

| Context | Font | Min Size | Weight | Letter-Spacing |
|---------|------|----------|--------|----------------|
| **Hero headlines** | Bebas Neue | 56px (clamp) | 400 | 0.02em |
| **Section headlines** | Bebas Neue | 32px (clamp) | 400 | 0.02em |
| **Metric values** (large) | Bebas Neue | 20px | 400 | 0.06em |
| **Body text** | Outfit | 14px (never below 13px) | 400 | normal |
| **UI labels** | Outfit | 13px | 500–600 | 0.05em |
| **Data values** | JetBrains Mono | 13px | 400–500 | normal |
| **Tiny labels / tags** | JetBrains Mono | 11px | 400 | 0.3em |
| **Button text** | Outfit | 14px | 600 | 0.08em |

> [!CAUTION]
> **Bebas Neue is ONLY for large display text** (headlines ≥ 20px). Never use it for body copy, buttons, or small labels. Its condensed form destroys readability below 20px.

### 2.3 Line Height & Spacing

- **Body paragraphs**: `line-height: 1.6` minimum, `1.7` preferred
- **Headlines**: `line-height: 0.88–0.92` (tight for impact)
- **Data labels**: `line-height: 1.4`
- **Paragraph max-width**: `max-w-lg` (512px) to maintain 45–75 character line length

---

## 3. Color System

The color system uses CSS Custom Properties scoped to `.s4-dark` and `.s4-light` classes. All components reference variables — **never hardcode hex values in JSX**.

### 3.1 Token Map

| Token | Dark Mode | Light Mode | Usage |
|-------|-----------|------------|-------|
| `--s4-bg` | `#060606` | `#FAFAF8` | Page background |
| `--s4-bg-elevated` | `#0a0a0a` | `#FFFFFF` | Cards, modals, popovers |
| `--s4-bg-card` | `rgba(255,255,255,0.01)` | `rgba(0,0,0,0.02)` | Subtle card fill |
| `--s4-bg-card-hover` | `rgba(255,255,255,0.03)` | `rgba(0,0,0,0.04)` | Card hover state |
| `--s4-border` | `rgba(255,255,255,0.04)` | `rgba(0,0,0,0.06)` | Subtle dividers |
| `--s4-border-strong` | `rgba(255,255,255,0.06)` | `rgba(0,0,0,0.10)` | Card borders, table headers |
| `--s4-text-primary` | `#ffffff` | `#0a0a0a` | Headlines, key values |
| `--s4-text-body` | `#a3a3a3` | `#525252` | Paragraphs, descriptions |
| `--s4-text-secondary` | `#737373` | `#737373` | Supporting text |
| `--s4-text-muted` | `#525252` | `#a3a3a3` | Labels, meta info |
| `--s4-text-faint` | `#404040` | `#d4d4d4` | Icons, decorative elements |
| `--s4-accent` | `#f43f5e` (rose-500) | `#e11d48` (rose-700) | Primary accent, CTAs |
| `--s4-accent-text` | `#fb7185` (rose-400) | `#be123c` (rose-800) | Accent text |
| `--s4-accent-subtle` | `rgba(244,63,94,0.1)` | `rgba(225,29,72,0.06)` | Accent backgrounds |
| `--s4-accent-border` | `rgba(244,63,94,0.2)` | `rgba(225,29,72,0.15)` | Accent borders |
| `--s4-grid-line` | `#141414` | `#e5e5e5` | Chart grid lines |
| `--s4-bar-bg` | `#262626` | `#e5e5e5` | Progress bar tracks |
| `--s4-nav-bg` | `rgba(6,6,6,0.9)` | `rgba(250,250,248,0.9)` | Nav backdrop |
| `--s4-ghost-text` | `rgba(255,255,255,0.02)` | `rgba(0,0,0,0.03)` | Background watermark text |

### 3.2 Semantic Colors (Theme-Independent)

These colors are used for domain-specific meaning and **do not change** between themes:

| Color | Hex | Usage |
|-------|-----|-------|
| **Emerald** | `#34d399` | Live status, positive sentiment, good deltas |
| **Red** | `#f87171` | Frustrated sentiment, negative deltas, warnings |
| **Sky** | `#38bdf8` | Analytical sentiment, neutral indicators |
| **Yellow** | `#eab308` | Medium tyre compound |
| **White/Neutral** | `#d4d4d4` | Hard tyre compound |
| **Red** | `#ef4444` | Soft tyre compound |
| **Blue** | `#3b82f6` | Red Bull team color |
| **Orange** | `#f97316` | McLaren team color |

### 3.3 Contrast Requirements

- **Primary text on background**: minimum 7:1 contrast ratio (WCAG AAA)
- **Body text on background**: minimum 4.5:1 contrast ratio (WCAG AA)
- **Accent on background**: minimum 3:1 contrast ratio for large text

---

## 4. Layout & Spacing

### 4.1 Grid System

```
Max content width:     1440px
Horizontal padding:    20px (mobile) → 40px (desktop)
Section padding:       56px (mobile) → 80px (desktop) vertical
Gap between sections:  0px (sections are edge-to-edge, divided by 1px borders)
Column system:         12-column CSS Grid
Gutter:                20px (gap-5)
```

### 4.2 The 8px Spacing Scale

All spacing values must be multiples of 4px, preferring 8px increments:

```
4px   → micro gap (icon to label)
8px   → tight gap  
12px  → compact spacing
16px  → base spacing
20px  → comfortable spacing (gap-5)
24px  → section element spacing
32px  → subsection separation
40px  → major section separation
56px  → section vertical padding (mobile)
80px  → section vertical padding (desktop)
```

### 4.3 Section Pattern

Every major section follows this anatomy:

```
┌─────────────────────────────────────────┐
│ 1px border-bottom (--s4-border)         │
│                                         │
│  ┌── Section label ──────────────────┐  │
│  │  [accent line] + [MONO LABEL]     │  │
│  └───────────────────────────────────┘  │
│                                         │
│  ┌── Display headline ───────────────┐  │
│  │  BEBAS NEUE                       │  │
│  │  ACCENT WORD                      │  │
│  └───────────────────────────────────┘  │
│                                         │
│  ┌── Body / content ─────────────────┐  │
│  │  Outfit body text, max-w-lg       │  │
│  └───────────────────────────────────┘  │
│                                         │
│  ┌── Data visualization ─────────────┐  │
│  │  Charts / tables / metrics        │  │
│  └───────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

---

## 5. Component Guidelines

### 5.1 Section Label

The consistent indicator before every section:

```
[8px accent line] + [12px gap] + [11px JetBrains Mono, 0.3em tracking, uppercase]
```

Color: `--s4-accent` for the line, `--s4-accent-text` at 70% opacity for the text.

### 5.2 Cards & Panels

- **Border**: `1px solid var(--s4-border-strong)`
- **Background**: `var(--s4-bg-card)`
- **Border radius**: `2px` (rounded-sm) — brutalist, not rounded
- **Padding**: `24px` mobile, `32px` desktop
- **No shadows** — borders define edges

### 5.3 Tables

- **Header row**: `11px` JetBrains Mono, uppercase, tracking `0.15em`, color `--s4-text-muted`
- **Body rows**: Separated by `1px border --s4-border`
- **Data cells**: `14px` JetBrains Mono for numeric, Outfit for text
- **Hover state**: `var(--s4-bg-card-hover)`
- **Zebra striping**: None. Use hover only.

### 5.4 Buttons

| Variant | Background | Text | Border |
|---------|------------|------|--------|
| **Primary** | `--s4-accent` | `#fff` (always white) | none |
| **Secondary** | transparent | `--s4-text-body` | `1px solid --s4-border-strong` |
| **Tab (active)** | `--s4-accent-subtle` | `--s4-accent-text` | `1px solid --s4-accent-border` |
| **Tab (inactive)** | transparent | `--s4-text-secondary` | `1px solid transparent` |

All buttons: `rounded-sm`, `14px` Outfit, `font-semibold`, `tracking-wider uppercase`.

### 5.5 Charts & Data Visualization

- **Grid lines**: `0.5px`, color `--s4-grid-line`
- **Primary data line**: `2px` stroke, accent color
- **Secondary data line**: `1.5px` stroke, dashed, muted color
- **Data points**: `3px` radius circles, accent fill
- **Area fills**: Gradient from accent at `0.08–0.1` opacity → `0` opacity
- **Y-axis labels**: `10px` JetBrains Mono, color `--s4-text-muted`
- **Legends**: `13px`, inline, with small colored bars (not circles)

### 5.6 Progress Bars

- **Track**: `var(--s4-bar-bg)`, `6px` height, `rounded-full`
- **Fill**: Contextual color at `0.5–0.6` opacity, `rounded-full`
- **Accompanying label**: `11px` JetBrains Mono to the right

### 5.7 The Marquee Ticker

- **Speed**: `25s` linear infinite
- **Font**: `11px` JetBrains Mono, tracking `0.15em`
- **Separators**: Accent dot (`●`) and faint dash (`—`)
- **Position**: Above navigation, full width
- **Purpose**: Conveys live-ness. Use real data points when connected.

---

## 6. Interaction Patterns

### 6.1 Transitions

| Element | Duration | Easing | Property |
|---------|----------|--------|----------|
| Color changes | 150ms | ease | `color`, `background-color`, `border-color` |
| Hover reveals | 200ms | ease-out | `opacity`, `transform` |
| Tab switches | Instant (0ms) | — | Content swap (no animation) |
| Layout shifts | 300ms | ease-in-out | `transform`, `height` |
| Theme toggle | Instant | — | Class swap, CSS variables cascade |

### 6.2 Hover States

- **Cards**: Background shifts to `--s4-bg-card-hover`
- **Icons in cards**: Color shifts to `--s4-accent-text`
- **Buttons**: Primary darkens 10%. Secondary border brightens.
- **Nav links**: Opacity `0.7` → `1.0`

### 6.3 Theme Toggle

- **Icon**: Sun (to switch to light) / Moon (to switch to dark)
- **Location**: Navigation bar, right side, before "Exit" link
- **Mechanism**: React state toggles class on root container
- **Persistence**: `localStorage` in production (not prototype)

---

## 7. Accessibility

- All interactive elements have visible focus rings (`outline-ring`)
- Minimum touch target: `44×44px` for mobile
- Color is never the **only** indicator — always paired with text or shape
- All charts have text-based alternatives or hover tooltips
- ARIA labels on icon-only buttons (e.g., theme toggle)
- Reduced motion: Marquee respects `prefers-reduced-motion: reduce`

---

## 8. Implementation Plan

### Phase 0: Foundation (Current State ✅)

- [x] Next.js 16 App Router initialized
- [x] Tailwind v4 + shadcn/ui configured
- [x] Google Fonts loaded (Bebas Neue, Outfit, JetBrains Mono)
- [x] Final prototype at `/prototypes/final`
- [x] Dark + Light theme system via CSS custom properties
- [x] Theme toggle in navigation

### Phase 1: The Plumbing (Weeks 1–2)

| # | Task | Priority | Status |
|---|------|----------|--------|
| 1.1 | Set up MongoDB Atlas cluster, create database `sector4` | 🔴 High | ✅ Done |
| 1.2 | Implement Mongoose connection pooling in [src/lib/mongodb.ts](file:///C:/Users/tejasv/Documents/ai/Formula%201/src/lib/mongodb.ts) | 🔴 High | ✅ Done |
| 1.3 | Create Mongoose schemas: `race_weekends`, `predictions_memory`, `telemetry_cache` | 🔴 High | ✅ Done |
| 1.4 | Build OpenF1 client utility (`src/lib/openf1.ts`) with retry logic + rate limiting | 🔴 High | ✅ Done |
| 1.5 | Set up environment variables: `MONGODB_URI`, `GEMINI_API_KEY`, `OPENF1_BASE_URL` | 🔴 High | ✅ Done |
| 1.6 | Create `/api/health` route to verify DB + API connectivity | 🟡 Medium | ✅ Done |
| 1.7 | Extract design system CSS variables into [globals.css](file:///C:/Users/tejasv/Documents/ai/Formula%201/src/app/globals.css) (out of prototype) | 🟡 Medium | ✅ Done |

### Phase 2: Data Engineering (Weeks 3–4)

| # | Task | Priority | Status |
|---|------|----------|--------|
| 2.1 | Build Server Action: Fetch + downsample `/car_data` to 1Hz | 🔴 High | ✅ Done |
| 2.2 | Build Server Action: Fetch `/laps` + calculate best sectors | 🔴 High | ✅ Done |
| 2.3 | Build Server Action: Fetch `/stints` + compute degradation slopes | 🔴 High | ✅ Done |
| 2.4 | Build Server Action: Fetch `/weather` + aggregate session conditions | 🟡 Medium | ✅ Done |
| 2.5 | Build Server Action: Fetch `/team_radio` transcripts | 🟡 Medium | ✅ Done |
| 2.6 | Implement track-distance alignment for Ghost Lap comparison | 🟡 Medium | ✅ Done |
| 2.7 | Write telemetry caching layer → MongoDB `telemetry_cache` | 🔴 High | ✅ Done |
| 2.8 | Build Vercel Cron trigger for post-session processing | 🟢 Low | ✅ Done |

Implemented in:

- [src/types/telemetry.ts](file:///C:/Users/tejasv/Documents/ai/Formula%201/src/types/telemetry.ts)
- [src/lib/telemetry.ts](file:///C:/Users/tejasv/Documents/ai/Formula%201/src/lib/telemetry.ts)
- [src/actions/ingest-session.ts](file:///C:/Users/tejasv/Documents/ai/Formula%201/src/actions/ingest-session.ts)
- [src/app/api/ingest/route.ts](file:///C:/Users/tejasv/Documents/ai/Formula%201/src/app/api/ingest/route.ts)
- [vercel.json](file:///C:/Users/tejasv/Documents/ai/Formula%201/vercel.json)

Verification status:

- [x] Historical session ingest succeeds without page-load fetching
- [x] MongoDB cache writes are idempotent across repeated ingests
- [x] `telemetry_cache` stores downsampled lap telemetry keyed by session/driver/lap
- [x] `race_weekends` stores weather and session-level rollups for downstream UI/AI use

### Phase 3: AI Integration (Weeks 5–6)

| # | Task | Priority | Status |
|---|------|----------|--------|
| 3.1 | Install + configure Vercel AI SDK with Gemini provider | 🔴 High | ✅ Done |
| 3.2 | Write system prompt: Quali Predictor (with memory injection) | 🔴 High | ✅ Done |
| 3.3 | Write system prompt: Ghost Lap Narrator | 🟡 Medium | ✅ Done |
| 3.4 | Write system prompt: Pitwall Comms Sentiment Analyzer | 🟡 Medium | ✅ Done |
| 3.5 | Write system prompt: Strategy Overcut/Undercut Assistant | 🟡 Medium | ✅ Done |
| 3.6 | Build prediction → comparison → retrospective pipeline | 🔴 High | ✅ Done |
| 3.7 | Implement MongoDB read/write for `predictions_memory` | 🔴 High | ✅ Done |
| 3.8 | Write TruePace analysis logic (cornering vs straight speed) | 🟡 Medium | ✅ Done |

### Phase 4: Dashboard UI (Weeks 7–8)

| # | Task | Priority | Status |
|---|------|----------|--------|
| 4.1 | Build `<DashboardLayout>` with sidebar nav + theme toggle | 🔴 High | ⬜ To Do |
| 4.2 | Build `<SpeedTrace>` Recharts component (ghost lap overlay) | 🔴 High | ⬜ To Do |
| 4.3 | Build `<LapTimeChart>` component (stint progression) | 🔴 High | ⬜ To Do |
| 4.4 | Build `<StrategyChart>` component (pit windows + crossover) | 🔴 High | ⬜ To Do |
| 4.5 | Build `<DriverCard>` component (position, pace, team color) | 🟡 Medium | ⬜ To Do |
| 4.6 | Build `<StintTable>` component (compounds, deg rate, wear) | 🟡 Medium | ⬜ To Do |
| 4.7 | Build `<SectorBreakdown>` component (deltas + timing) | 🟡 Medium | ⬜ To Do |
| 4.8 | Build `<RadioComms>` component (sentiment + confidence bar) | 🟡 Medium | ⬜ To Do |
| 4.9 | Build `<AIPrediction>` streaming component (Gemini output) | 🔴 High | ⬜ To Do |
| 4.10 | Build `<MarqueeTicker>` production component (real data) | 🟢 Low | ⬜ To Do |
| 4.11 | Wire all routes: `/dashboard`, `/analysis`, `/strategy`, `/comms` | 🔴 High | ⬜ To Do |
| 4.12 | Implement `localStorage` theme persistence | 🟢 Low | ⬜ To Do |

### Phase 5: Polish & Deploy (Weeks 9–10)

| # | Task | Priority | Status |
|---|------|----------|--------|
| 5.1 | Performance audit: Lighthouse ≥ 90 across all categories | 🔴 High | ⬜ To Do |
| 5.2 | SEO: Meta descriptions, OG images, structured data | 🟡 Medium | ⬜ To Do |
| 5.3 | Mobile responsiveness audit (320px → 1440px) | 🔴 High | ⬜ To Do |
| 5.4 | Error boundaries and loading states for all async components | 🔴 High | ⬜ To Do |
| 5.5 | Add `prefers-reduced-motion` checks for marquee + animations | 🟡 Medium | ⬜ To Do |
| 5.6 | Deploy to Vercel with environment variables | 🔴 High | ⬜ To Do |
| 5.7 | End-to-end test: Full race weekend data flow | 🔴 High | ⬜ To Do |

---

## 9. File Structure (Target)

```
src/
├── app/
│   ├── layout.tsx                    # Root layout, fonts, theme provider
│   ├── page.tsx                      # Landing / entry point
│   ├── globals.css                   # Design system CSS variables
│   ├── dashboard/
│   │   ├── layout.tsx                # Dashboard shell (sidebar, nav)
│   │   ├── page.tsx                  # Overview (stats + charts)
│   │   ├── analysis/page.tsx         # Lap analysis + sector breakdown
│   │   ├── strategy/page.tsx         # Pit strategy simulator
│   │   ├── comms/page.tsx            # Radio sentiment feed
│   │   └── ghost-lap/page.tsx        # Ghost lap comparison
│   └── api/
│       ├── health/route.ts           # Connectivity check
│       ├── ingest/route.ts           # Cron-triggered data pipeline
│       └── predict/route.ts          # Gemini prediction endpoint
├── components/
│   ├── charts/
│   │   ├── SpeedTrace.tsx
│   │   ├── LapTimeChart.tsx
│   │   └── StrategyChart.tsx
│   ├── data/
│   │   ├── DriverCard.tsx
│   │   ├── StintTable.tsx
│   │   ├── SectorBreakdown.tsx
│   │   └── MetricStack.tsx
│   ├── ai/
│   │   ├── AIPrediction.tsx
│   │   └── RadioComms.tsx
│   └── layout/
│       ├── Navbar.tsx
│       ├── Sidebar.tsx
│       ├── MarqueeTicker.tsx
│       └── ThemeToggle.tsx
├── lib/
│   ├── mongodb.ts                    # Connection pooling
│   ├── openf1.ts                     # API client + retry logic
│   ├── utils.ts                      # cn() helper
│   └── telemetry.ts                  # Downsample + alignment algorithms
├── models/
│   ├── race_weekend.ts               # Mongoose schema
│   ├── predictions_memory.ts         # Mongoose schema
│   └── telemetry_cache.ts            # Mongoose schema
├── actions/
│   ├── ingest-session.ts             # Server Action: pull + process
│   ├── run-prediction.ts             # Server Action: Gemini call
│   └── evaluate-prediction.ts        # Server Action: retrospective
└── types/
    ├── openf1.ts                     # API response types
    ├── telemetry.ts                  # Processed data types
    └── predictions.ts                # AI prediction types
```

---

## 10. Don'ts — Hard Rules

> [!WARNING]
> Violating any of these rules will break the design system integrity.

1. **Don't hardcode hex colors** — Always use CSS variables (`var(--s4-*)`)
2. **Don't use Bebas Neue below 20px** — It becomes illegible
3. **Don't use decorative shadows** — Use 1px borders only
4. **Don't use border-radius > 4px** on data components — Keep brutalist
5. **Don't animate content swaps** — Tab changes are instant
6. **Don't use `opacity` below `0.4`** for any readable text
7. **Don't break the section label pattern** — Every section starts with `[line] + [mono label]`
8. **Don't exceed `max-w-[1440px]`** on content containers
9. **Don't use Tailwind color classes** for themed elements — CSS vars only
10. **Don't fetch OpenF1 data on user page load** — Always read from MongoDB cache
