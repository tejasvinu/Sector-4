---
trigger: always_on
---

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
