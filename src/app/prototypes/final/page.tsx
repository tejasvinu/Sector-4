"use client";

import Link from "next/link";
import { useState } from "react";
import {
    Activity,
    ArrowRight,
    Brain,
    Database,
    Moon,
    Radio,
    Sun,
    Timer,
    TrendingUp,
    Zap,
} from "lucide-react";

/* ─── Reusable Tab Button ─── */
function Tab({
    active,
    children,
    onClick,
}: {
    active: boolean;
    children: React.ReactNode;
    onClick: () => void;
}) {
    return (
        <button
            onClick={onClick}
            className={`s4-tab ${active ? "s4-tab-active" : "s4-tab-inactive"}`}
        >
            {children}
        </button>
    );
}

/* ═══════════════════════════════════════════════════════
   SECTOR 4 — FINAL ITERATION
   Monza kinetics × Suzuka precision, readability-first
   ═══════════════════════════════════════════════════════ */

export default function FinalPrototype() {
    const [activeTab, setActiveTab] = useState<"overview" | "drivers" | "stints">("overview");
    const [theme, setTheme] = useState<"dark" | "light">("dark");
    const isDark = theme === "dark";

    return (
        <div
            className={`${isDark ? "s4-dark" : "s4-light"} s4-shell overflow-x-hidden antialiased`}
        >
            {/* ─────────────────────────────────────────────────
          MARQUEE TICKER — live session data stream
      ───────────────────────────────────────────────── */}
            <div className="overflow-hidden py-2.5" style={{ borderBottom: "1px solid var(--s4-border)" }}>
                <div className="s4-marquee flex whitespace-nowrap gap-10">
                    {[0, 1].map((idx) => (
                        <div
                            key={idx}
                            className="flex gap-10 shrink-0 text-[11px] tracking-widest"
                            style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-muted)" }}
                        >
                            <span>VER 1:24.312</span>
                            <span style={{ color: "var(--s4-accent)", opacity: 0.6 }}>●</span>
                            <span>NOR +0.206</span>
                            <span style={{ color: "var(--s4-text-faint)" }}>—</span>
                            <span>TRACK 42°C</span>
                            <span style={{ color: "var(--s4-accent)", opacity: 0.6 }}>●</span>
                            <span>X-MODE 74%</span>
                            <span style={{ color: "var(--s4-text-faint)" }}>—</span>
                            <span>STINT 2 HARD</span>
                            <span style={{ color: "var(--s4-accent)", opacity: 0.6 }}>●</span>
                            <span>MEMORY 847 DOCS</span>
                            <span style={{ color: "var(--s4-text-faint)" }}>—</span>
                            <span>LATENCY 9MS</span>
                            <span style={{ color: "var(--s4-accent)", opacity: 0.6 }}>●</span>
                            <span>MGU-K NOMINAL</span>
                            <span style={{ color: "var(--s4-text-faint)" }}>—</span>
                            <span>CONFIDENCE 96.1%</span>
                            <span style={{ color: "var(--s4-accent)", opacity: 0.6 }}>●</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* ─────────────────────────────────────────────────
          NAVIGATION
      ───────────────────────────────────────────────── */}
            <nav className="sticky top-0 z-50 backdrop-blur-lg" style={{ borderBottom: "1px solid var(--s4-border)", backgroundColor: "var(--s4-nav-bg)" }}>
                <div className="flex items-center justify-between px-5 md:px-10 py-4 max-w-[1440px] mx-auto">
                    <div className="flex items-center gap-4">
                        <div className="h-2 w-8 rounded-full" style={{ backgroundColor: "var(--s4-accent)" }} />
                        <span className="text-sm font-semibold tracking-wider uppercase" style={{ color: "var(--s4-text-primary)" }}>
                            Sector 4
                        </span>
                    </div>

                    <div className="hidden md:flex items-center gap-8 text-[13px] font-medium" style={{ color: "var(--s4-text-secondary)" }}>
                        {["Dashboard", "Analysis", "Strategy", "Comms", "Pipeline"].map((item) => (
                            <a key={item} href={`#${item.toLowerCase()}`} className="hover:opacity-100 opacity-70 transition-opacity">
                                {item}
                            </a>
                        ))}
                    </div>

                    <div className="flex items-center gap-3">
                        <div
                            className="hidden sm:flex items-center gap-2 rounded-full px-3 py-1.5"
                            style={{
                                backgroundColor: "color-mix(in srgb, var(--s4-live) 10%, transparent)",
                                border: "1px solid color-mix(in srgb, var(--s4-live) 20%, transparent)",
                            }}
                        >
                            <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: "var(--s4-live)" }} />
                            <span
                                className="text-[11px] tracking-widest"
                                style={{ color: "var(--s4-live)", fontFamily: "var(--font-mono)" }}
                            >
                                LIVE
                            </span>
                        </div>
                        <button
                            onClick={() => setTheme(isDark ? "light" : "dark")}
                            className="p-2 rounded-lg transition-colors"
                            style={{ color: "var(--s4-text-secondary)", backgroundColor: "var(--s4-bg-card)" }}
                            aria-label="Toggle theme"
                        >
                            {isDark ? <Sun size={16} /> : <Moon size={16} />}
                        </button>
                        <Link
                            href="/"
                            className="text-[13px] transition-colors"
                            style={{ color: "var(--s4-text-secondary)" }}
                        >
                            ← Exit
                        </Link>
                    </div>
                </div>
            </nav>

            {/* ─────────────────────────────────────────────────
          HERO — Condensed display type + readable body
      ───────────────────────────────────────────────── */}
            <section className="relative overflow-hidden" style={{ borderBottom: "1px solid var(--s4-border)" }}>
                {/* Faint background word */}
                <div
                    className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
                    aria-hidden="true"
                >
                    <span
                        className="text-[clamp(80px,22vw,320px)] leading-none"
                        style={{ fontFamily: "var(--font-display)", letterSpacing: "0.05em", color: "var(--s4-ghost-text)" }}
                    >
                        PITWALL
                    </span>
                </div>

                <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
                        <div className="lg:col-span-7">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="h-px w-10" style={{ backgroundColor: "var(--s4-accent)" }} />
                                <span
                                    className="text-[11px] tracking-[0.3em] uppercase"
                                    style={{ fontFamily: "var(--font-mono)", color: "var(--s4-accent-text)", opacity: 0.7 }}
                                >
                                    F1 Intelligence Platform — 2026
                                </span>
                            </div>

                            <h1
                                className="text-[clamp(3.5rem,10vw,9rem)] leading-[0.88] mb-8"
                                style={{ fontFamily: "var(--font-display)", letterSpacing: "0.02em", color: "var(--s4-text-primary)" }}
                            >
                                THE VIRTUAL
                                <br />
                                <span style={{ color: "var(--s4-accent)" }}>PITWALL</span>
                            </h1>

                            <p className="text-base md:text-lg leading-relaxed max-w-lg mb-10" style={{ color: "var(--s4-text-body)" }}>
                                Processing gigabytes of live F1 telemetry through Next.js Server Components.
                                Gemini LLM inference combined with a MongoDB memory loop that compounds
                                accuracy across every race weekend.
                            </p>

                            <div className="flex flex-wrap gap-3">
                                <button
                                    className="flex items-center gap-3 px-7 py-4 text-sm font-semibold tracking-wider uppercase transition-colors rounded-sm group"
                                    style={{ backgroundColor: "var(--s4-accent)", color: "var(--s4-white)" }}
                                >
                                    Enter Dashboard
                                    <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                                </button>
                                <button className="flex items-center gap-3 px-7 py-4 text-sm font-semibold tracking-wider uppercase transition-colors rounded-sm" style={{ border: "1px solid var(--s4-border-strong)", color: "var(--s4-text-body)" }}>
                                    Load Demo
                                </button>
                            </div>
                        </div>

                        {/* Hero Stats */}
                        <div className="lg:col-span-5">
                            <div className="grid grid-cols-2 gap-px rounded-sm overflow-hidden" style={{ backgroundColor: "var(--s4-border)" }}>
                                {[
                                    { label: "Model Accuracy", value: "96.1%", icon: TrendingUp },
                                    { label: "Avg Latency", value: "9ms", icon: Timer },
                                    { label: "Memory Docs", value: "847", icon: Database },
                                    { label: "Sessions Tracked", value: "52", icon: Activity },
                                ].map((stat) => (
                                    <div
                                        key={stat.label}
                                        className="p-5 md:p-6 group transition-colors"
                                        style={{ backgroundColor: "var(--s4-bg)" }}
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <stat.icon
                                                size={15}
                                                style={{ color: "var(--s4-text-faint)" }}
                                            />
                                            <span
                                                className="text-[10px] tracking-widest uppercase"
                                                style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-muted)" }}
                                            >
                                                {stat.label}
                                            </span>
                                        </div>
                                        <div
                                            className="text-2xl font-semibold"
                                            style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-primary)" }}
                                        >
                                            {stat.value}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─────────────────────────────────────────────────
          SPLIT TELEMETRY — chart left, metrics right
      ───────────────────────────────────────────────── */}
            <section id="dashboard" style={{ borderBottom: "1px solid var(--s4-border)" }}>
                <div className="grid grid-cols-1 lg:grid-cols-2">
                    {/* Left: Speed trace */}
                    <div className="p-6 md:p-10" style={{ borderBottom: "1px solid var(--s4-border)", borderRight: "none" }}>
                        <div className="flex items-center gap-3 mb-8">
                            <div className="h-px w-8" style={{ backgroundColor: "var(--s4-accent)" }} />
                            <span
                                className="text-[11px] tracking-[0.3em] uppercase"
                                style={{ fontFamily: "var(--font-mono)", color: "var(--s4-accent-text)", opacity: 0.7 }}
                            >
                                Speed Trace — Ghost Lap
                            </span>
                        </div>

                        <div className="relative h-56 mb-5">
                            <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
                                <defs>
                                    <linearGradient id="traceGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="var(--s4-accent)" stopOpacity={isDark ? "0.1" : "0.08"} />
                                        <stop offset="100%" stopColor="var(--s4-accent)" stopOpacity="0" />
                                    </linearGradient>
                                </defs>
                                {[40, 80, 120, 160].map((y) => (
                                    <line key={y} x1="0" y1={y} x2="500" y2={y} stroke="var(--s4-grid-line)" strokeWidth="0.5" />
                                ))}
                                <path
                                    d="M0,170 C25,158 50,130 100,112 C150,95 175,65 250,45 C325,25 350,48 400,40 C450,32 475,42 500,36 L500,200 L0,200 Z"
                                    fill="url(#traceGrad)"
                                />
                                <path
                                    d="M0,170 C25,158 50,130 100,112 C150,95 175,65 250,45 C325,25 350,48 400,40 C450,32 475,42 500,36"
                                    fill="none"
                                    stroke="var(--s4-accent)"
                                    strokeWidth="2"
                                />
                                <path
                                    d="M0,180 C25,170 50,148 100,135 C150,122 175,98 250,82 C325,68 350,78 400,74 C450,68 475,74 500,70"
                                    fill="none"
                                    stroke="var(--s4-text-body)"
                                    strokeWidth="1.5"
                                    strokeDasharray="5 4"
                                />
                            </svg>
                            <div
                                className="absolute top-0 left-0 bottom-0 flex flex-col justify-between text-[10px]"
                                style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-muted)" }}
                            >
                                <span>340</span><span>300</span><span>260</span><span>220</span><span>180</span>
                            </div>
                        </div>

                        <div className="flex gap-8 text-[13px]">
                            <div className="flex items-center gap-2">
                                <div className="h-0.5 w-4 rounded" style={{ backgroundColor: "var(--s4-accent)" }} />
                                <span style={{ color: "var(--s4-text-body)" }}>VER — 1:24.312</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-0.5 w-4 rounded" style={{ backgroundColor: "var(--s4-text-muted)", borderTop: "1.5px dashed" }} />
                                <span style={{ color: "var(--s4-text-secondary)" }}>NOR — 1:24.518</span>
                            </div>
                        </div>
                    </div>

                    {/* Right: Metric stack */}
                    <div className="flex flex-col">
                        {[
                            { label: "Best Lap", value: "1:24.312", sub: "VER — Stint 2 / Hard", icon: Timer },
                            { label: "AI Confidence", value: "96.1%", sub: "Gemini Prediction Engine", icon: Brain },
                            { label: "Degradation", value: "−0.12s / lap", sub: "Hard compound average", icon: TrendingUp },
                            { label: "Aero Deploy", value: "74% X-Mode", sub: "Active aero allocation", icon: Zap },
                        ].map((m, i) => (
                            <div
                                key={m.label}
                                className="flex items-center gap-6 px-6 md:px-10 py-7 group transition-colors"
                                style={{ borderBottom: i < 3 ? "1px solid var(--s4-border)" : "none" }}
                            >
                                <m.icon size={18} style={{ color: "var(--s4-text-faint)" }} className="shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <div
                                        className="text-[11px] tracking-widest uppercase mb-1"
                                        style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-muted)" }}
                                    >
                                        {m.label}
                                    </div>
                                    <div
                                        className="text-xl font-semibold"
                                        style={{ fontFamily: "var(--font-display)", letterSpacing: "0.06em", color: "var(--s4-text-primary)" }}
                                    >
                                        {m.value}
                                    </div>
                                </div>
                                <span
                                    className="text-xs hidden sm:block"
                                    style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-muted)" }}
                                >
                                    {m.sub}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─────────────────────────────────────────────────
          TABBED ANALYSIS PANEL
      ───────────────────────────────────────────────── */}
            <section id="analysis" style={{ borderBottom: "1px solid var(--s4-border)" }}>
                <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-14 md:py-20">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-4">
                        <div className="flex items-center gap-3">
                            <div className="h-px w-8" style={{ backgroundColor: "var(--s4-accent)" }} />
                            <span
                                className="text-[11px] tracking-[0.3em] uppercase"
                                style={{ fontFamily: "var(--font-mono)", color: "var(--s4-accent-text)", opacity: 0.7 }}
                            >
                                Live Analysis
                            </span>
                        </div>
                        <div className="flex gap-1">
                            <Tab active={activeTab === "overview"} onClick={() => setActiveTab("overview")}>
                                Overview
                            </Tab>
                            <Tab active={activeTab === "drivers"} onClick={() => setActiveTab("drivers")}>
                                Drivers
                            </Tab>
                            <Tab active={activeTab === "stints"} onClick={() => setActiveTab("stints")}>
                                Stints
                            </Tab>
                        </div>
                    </div>

                    {/* ── Tab: Overview ── */}
                    {activeTab === "overview" && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                            <div className="lg:col-span-8 p-6 md:p-8 rounded-sm" style={{ border: "1px solid var(--s4-border-strong)", backgroundColor: "var(--s4-bg-card)" }}>
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-base font-semibold" style={{ color: "var(--s4-text-primary)" }}>Lap Time Progression</h3>
                                    <span
                                        className="text-[11px]"
                                        style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-muted)" }}
                                    >
                                        Last 12 laps
                                    </span>
                                </div>
                                <div className="relative h-44 mb-4">
                                    <svg className="w-full h-full" viewBox="0 0 600 160" preserveAspectRatio="none">
                                        <defs>
                                            <linearGradient id="lapGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="var(--s4-accent)" stopOpacity="0.08" />
                                                <stop offset="100%" stopColor="var(--s4-accent)" stopOpacity="0" />
                                            </linearGradient>
                                        </defs>
                                        {[32, 64, 96, 128].map((y) => (
                                            <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="var(--s4-grid-line)" strokeWidth="0.5" />
                                        ))}
                                        <path
                                            d="M0,110 L50,105 L100,95 L150,100 L200,88 L250,78 L300,82 L350,72 L400,78 L450,65 L500,58 L550,62 L600,56"
                                            fill="url(#lapGrad)"
                                            stroke="none"
                                        />
                                        <path
                                            d="M0,110 L50,105 L100,95 L150,100 L200,88 L250,78 L300,82 L350,72 L400,78 L450,65 L500,58 L550,62 L600,56"
                                            fill="none"
                                            stroke="var(--s4-accent)"
                                            strokeWidth="2"
                                        />
                                        {/* Data dots */}
                                        {[
                                            [0, 110], [50, 105], [100, 95], [150, 100], [200, 88], [250, 78],
                                            [300, 82], [350, 72], [400, 78], [450, 65], [500, 58], [550, 62],
                                        ].map(([cx, cy], i) => (
                                            <circle key={i} cx={cx} cy={cy} r="3" fill="var(--s4-accent)" />
                                        ))}
                                    </svg>
                                </div>
                                <div
                                    className="flex justify-between text-[10px] px-1"
                                    style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-muted)" }}
                                >
                                    {Array.from({ length: 12 }, (_, i) => (
                                        <span key={i}>L{i + 13}</span>
                                    ))}
                                </div>
                            </div>

                            {/* Sector breakdown */}
                            <div className="lg:col-span-4 flex flex-col gap-px rounded-sm overflow-hidden" style={{ backgroundColor: "var(--s4-border)" }}>
                                {[
                                    { label: "Sector 1", time: "28.412s", delta: "−0.043", positive: true },
                                    { label: "Sector 2", time: "31.204s", delta: "+0.112", positive: false },
                                    { label: "Sector 3", time: "24.696s", delta: "−0.069", positive: true },
                                ].map((s) => (
                                    <div
                                        key={s.label}
                                        className="p-5 flex items-center justify-between"
                                        style={{ backgroundColor: "var(--s4-bg)" }}
                                    >
                                        <div>
                                            <div
                                                className="text-[11px] tracking-widest uppercase mb-1.5"
                                                style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-muted)" }}
                                            >
                                                {s.label}
                                            </div>
                                            <div
                                                className="text-xl font-semibold"
                                                style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-primary)" }}
                                            >
                                                {s.time}
                                            </div>
                                        </div>
                                        <span
                                            className="text-sm font-semibold"
                                            style={{
                                                color: s.positive ? "var(--s4-live)" : "var(--s4-negative)",
                                                fontFamily: "var(--font-mono)",
                                            }}
                                        >
                                            {s.delta}
                                        </span>
                                    </div>
                                ))}
                                <div className="p-5 flex items-center justify-between" style={{ backgroundColor: "var(--s4-bg)", borderTop: "1px solid var(--s4-accent-border)" }}>
                                    <div>
                                        <div
                                            className="text-[11px] tracking-widest uppercase mb-1.5"
                                            style={{ fontFamily: "var(--font-mono)", color: "var(--s4-accent-text)", opacity: 0.6 }}
                                        >
                                            Total
                                        </div>
                                        <div
                                            className="text-xl font-semibold"
                                            style={{ fontFamily: "var(--font-mono)", color: "var(--s4-accent-text)" }}
                                        >
                                            1:24.312
                                        </div>
                                    </div>
                                    <span
                                        className="text-xs font-medium"
                                        style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-secondary)" }}
                                    >
                                        FASTEST
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Tab: Drivers ── */}
                    {activeTab === "drivers" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px rounded-sm overflow-hidden" style={{ backgroundColor: "var(--s4-border)" }}>
                            {[
                                { pos: "01", name: "M. Verstappen", team: "Red Bull", lap: "1:24.312", pace: 97, color: "var(--s4-team-red-bull)" },
                                { pos: "02", name: "L. Norris", team: "McLaren", lap: "1:24.518", pace: 94, color: "var(--s4-team-mclaren)" },
                                { pos: "03", name: "O. Piastri", team: "McLaren", lap: "1:24.621", pace: 92, color: "var(--s4-team-mclaren)" },
                                { pos: "04", name: "C. Leclerc", team: "Ferrari", lap: "1:24.744", pace: 90, color: "var(--s4-team-ferrari)" },
                            ].map((d) => (
                                <div
                                    key={d.pos}
                                    className="p-6 relative overflow-hidden group transition-colors"
                                    style={{ backgroundColor: "var(--s4-bg)" }}
                                >
                                    <div
                                        className="absolute top-0 left-0 w-full h-[2px]"
                                        style={{ backgroundColor: d.color, opacity: 0.5 }}
                                    />
                                    <div className="flex items-center justify-between mb-4">
                                        <span
                                            className="text-3xl font-bold"
                                            style={{ color: "var(--s4-ghost-text)", fontFamily: "var(--font-display)", letterSpacing: "0.05em" }}
                                        >
                                            {d.pos}
                                        </span>
                                        <span
                                            className="text-[11px]"
                                            style={{ color: "var(--s4-text-muted)", fontFamily: "var(--font-mono)" }}
                                        >
                                            {d.team}
                                        </span>
                                    </div>
                                    <h4 className="text-[15px] font-semibold mb-1" style={{ color: "var(--s4-text-primary)" }}>{d.name}</h4>
                                    <div
                                        className="text-lg mb-4"
                                        style={{ color: "var(--s4-text-primary)", fontFamily: "var(--font-mono)" }}
                                    >
                                        {d.lap}
                                    </div>
                                    <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--s4-bar-bg)" }}>
                                        <div
                                            className="h-full rounded-full transition-all duration-700"
                                            style={{ width: `${d.pace}%`, backgroundColor: d.color, opacity: 0.6 }}
                                        />
                                    </div>
                                    <div
                                        className="flex justify-between mt-2 text-[11px]"
                                        style={{ color: "var(--s4-text-muted)", fontFamily: "var(--font-mono)" }}
                                    >
                                        <span>Pace Rating</span>
                                        <span>{d.pace}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* ── Tab: Stints ── */}
                    {activeTab === "stints" && (
                        <div className="rounded-sm overflow-hidden" style={{ border: "1px solid var(--s4-border-strong)", backgroundColor: "var(--s4-bg-card)" }}>
                            {/* Header */}
                            <div
                                className="hidden md:grid grid-cols-12 gap-0 text-[11px] tracking-widest uppercase px-6 py-4"
                                style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-muted)", borderBottom: "1px solid var(--s4-border-strong)" }}
                            >
                                <div className="col-span-1">Stint</div>
                                <div className="col-span-2">Compound</div>
                                <div className="col-span-2">Laps</div>
                                <div className="col-span-2">Avg Pace</div>
                                <div className="col-span-2">Deg Rate</div>
                                <div className="col-span-3">Wear</div>
                            </div>
                            {[
                                { stint: "1", compound: "Medium", compColor: "var(--s4-compound-medium)", laps: "1 – 15", avg: "1:26.4", deg: "−0.18s", wear: "90%" },
                                { stint: "2", compound: "Hard", compColor: "var(--s4-compound-hard)", laps: "16 – 34", avg: "1:25.8", deg: "−0.07s", wear: "35%" },
                                { stint: "3", compound: "Soft", compColor: "var(--s4-compound-soft)", laps: "35 – 48", avg: "1:25.1", deg: "−0.22s", wear: "95%" },
                            ].map((s) => (
                                <div
                                    key={s.stint}
                                    className="grid grid-cols-2 md:grid-cols-12 gap-4 md:gap-0 items-center px-6 py-5 last:border-b-0 transition-colors"
                                    style={{ borderBottom: "1px solid var(--s4-border)" }}
                                >
                                    <div className="md:col-span-1">
                                        <span
                                            className="text-lg font-bold"
                                            style={{ fontFamily: "var(--font-display)", letterSpacing: "0.05em", color: "var(--s4-ghost-text)" }}
                                        >
                                            {s.stint}
                                        </span>
                                    </div>
                                    <div className="md:col-span-2 flex items-center gap-2.5">
                                        <div
                                            className="h-3 w-3 rounded-full"
                                            style={{ backgroundColor: s.compColor, border: "1px solid var(--s4-border-strong)" }}
                                        />
                                        <span style={{ color: "var(--s4-text-body)" }} className="text-sm">{s.compound}</span>
                                    </div>
                                    <div className="md:col-span-2">
                                        <span className="text-sm" style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-secondary)" }}>
                                            L{s.laps}
                                        </span>
                                    </div>
                                    <div className="md:col-span-2">
                                        <span className="text-sm" style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-primary)" }}>
                                            {s.avg}
                                        </span>
                                    </div>
                                    <div className="md:col-span-2">
                                        <span className="text-sm" style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-secondary)" }}>
                                            {s.deg}
                                        </span>
                                    </div>
                                    <div className="md:col-span-3">
                                        <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: "var(--s4-bar-bg)" }}>
                                            <div
                                                className="h-full rounded-full"
                                                style={{ width: s.wear, backgroundColor: "var(--s4-accent)", opacity: 0.6 }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* ─────────────────────────────────────────────────
          STRATEGY — chart + AI insight
      ───────────────────────────────────────────────── */}
            <section id="strategy" style={{ borderBottom: "1px solid var(--s4-border)" }}>
                <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-14 md:py-20">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Left: Headline + AI callout */}
                        <div className="lg:col-span-4">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="h-px w-8" style={{ backgroundColor: "var(--s4-accent)" }} />
                                <span
                                    className="text-[11px] tracking-[0.3em] uppercase"
                                    style={{ fontFamily: "var(--font-mono)", color: "var(--s4-accent-text)", opacity: 0.7 }}
                                >
                                    Strategy Engine
                                </span>
                            </div>

                            <h2
                                className="text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.92] mb-6"
                                style={{ fontFamily: "var(--font-display)", letterSpacing: "0.02em", color: "var(--s4-text-primary)" }}
                            >
                                OVERCUT
                                <br />
                                <span style={{ color: "var(--s4-accent)" }}>WINDOW</span>
                                <br />
                                <span style={{ color: "var(--s4-text-muted)" }}>ANALYSIS</span>
                            </h2>

                            <p className="text-sm leading-relaxed mb-8 max-w-sm" style={{ color: "var(--s4-text-body)" }}>
                                Tyre degradation slopes mapped per compound. Crossover lap calculations
                                factor in pit-lane time loss and tyre warm-up phase.
                            </p>

                            <div className="p-5 rounded-sm" style={{ border: "1px solid var(--s4-border-strong)", backgroundColor: "var(--s4-bg-card)" }}>
                                <div className="flex items-start gap-3">
                                    <Brain
                                        size={16}
                                        className="mt-0.5 shrink-0"
                                        style={{ color: "var(--s4-accent-text)" }}
                                    />
                                    <div>
                                        <div
                                            className="text-[11px] tracking-widest uppercase mb-2"
                                            style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-primary)" }}
                                        >
                                            Gemini Strategy Call
                                        </div>
                                        <p className="text-sm leading-relaxed" style={{ color: "var(--s4-text-body)" }}>
                                            &quot;Norris must pit by Lap 22. Beyond this, the hard tyre
                                            warm-up phase will allow Verstappen to execute the undercut
                                            through Turns 4–7.&quot;
                                        </p>
                                        <div
                                            className="flex items-center gap-3 mt-3 text-[11px]"
                                            style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-muted)" }}
                                        >
                                            <span>Confidence: <span style={{ color: "var(--s4-accent-text)" }}>91.4%</span></span>
                                            <span>·</span>
                                            <span>2m ago</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right: Strategy chart */}
                        <div className="lg:col-span-8 p-6 md:p-8 rounded-sm" style={{ border: "1px solid var(--s4-border-strong)", backgroundColor: "var(--s4-bg-card)" }}>
                            <div className="flex items-center justify-between mb-6">
                                <span className="text-base font-semibold" style={{ color: "var(--s4-text-primary)" }}>2-Stop Race Simulation</span>
                                <div className="flex gap-1" style={{ fontFamily: "var(--font-mono)" }}>
                                    <button className="text-[11px] px-3 py-1.5 tracking-widest" style={{ color: "var(--s4-accent-text)", backgroundColor: "var(--s4-accent-subtle)" }}>
                                        2-STOP
                                    </button>
                                    <button className="text-[11px] px-3 py-1.5 transition-colors tracking-widest" style={{ color: "var(--s4-text-muted)" }}>
                                        3-STOP
                                    </button>
                                </div>
                            </div>

                            <div className="relative h-52 mb-5">
                                <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
                                    {[40, 80, 120, 160].map((y) => (
                                        <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="var(--s4-grid-line)" strokeWidth="0.5" />
                                    ))}
                                    {/* Pit windows */}
                                    <rect x="190" y="0" width="24" height="200" fill="var(--s4-accent)" fillOpacity="0.04" />
                                    <rect x="390" y="0" width="24" height="200" fill="var(--s4-accent)" fillOpacity="0.04" />
                                    <line x1="202" y1="0" x2="202" y2="200" stroke="var(--s4-accent)" strokeWidth="1" strokeDasharray="6 4" opacity="0.25" />
                                    <line x1="402" y1="0" x2="402" y2="200" stroke="var(--s4-accent)" strokeWidth="1" strokeDasharray="6 4" opacity="0.25" />
                                    {/* Stint lines */}
                                    <path d="M0,155 L80,145 L160,134 L200,142" fill="none" stroke="var(--s4-compound-medium)" strokeWidth="2.5" strokeLinecap="round" />
                                    <path d="M202,98 L280,90 L360,85 L400,92" fill="none" stroke="var(--s4-compound-hard)" strokeWidth="2.5" strokeLinecap="round" />
                                    <path d="M402,56 L480,50 L560,46 L600,44" fill="none" stroke="var(--s4-compound-medium)" strokeWidth="2.5" strokeLinecap="round" />
                                </svg>
                                <div className="absolute top-3 left-[33%] -translate-x-1/2 px-3 py-1 rounded-sm" style={{ backgroundColor: "var(--s4-accent-subtle)", border: "1px solid var(--s4-accent-border)" }}>
                                    <span
                                        className="text-[10px] tracking-wider"
                                        style={{ fontFamily: "var(--font-mono)", color: "var(--s4-accent-text)" }}
                                    >
                                        PIT 1 — LAP 16
                                    </span>
                                </div>
                                <div className="absolute top-3 left-[66%] -translate-x-1/2 px-3 py-1 rounded-sm" style={{ backgroundColor: "var(--s4-accent-subtle)", border: "1px solid var(--s4-accent-border)" }}>
                                    <span
                                        className="text-[10px] tracking-wider"
                                        style={{ fontFamily: "var(--font-mono)", color: "var(--s4-accent-text)" }}
                                    >
                                        PIT 2 — LAP 32
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-6 pt-4 text-[13px]" style={{ borderTop: "1px solid var(--s4-border)" }}>
                                <div className="flex items-center gap-2">
                                    <div className="h-0.5 w-4 rounded" style={{ backgroundColor: "var(--s4-compound-medium)" }} />
                                    <span style={{ color: "var(--s4-text-secondary)" }}>Medium</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="h-0.5 w-4 rounded" style={{ backgroundColor: "var(--s4-compound-hard)" }} />
                                    <span style={{ color: "var(--s4-text-secondary)" }}>Hard</span>
                                </div>
                                <div className="flex items-center gap-2 ml-auto">
                                    <div className="h-3 w-px" style={{ backgroundColor: "var(--s4-accent)", opacity: 0.4 }} />
                                    <span className="text-xs" style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-muted)" }}>
                                        Pit window
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─────────────────────────────────────────────────
          RADIO COMMS — sentiment analysis
      ───────────────────────────────────────────────── */}
            <section id="comms" style={{ borderBottom: "1px solid var(--s4-border)" }}>
                <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-14 md:py-20">
                    <div className="flex items-center gap-3 mb-10">
                        <div className="h-px w-8" style={{ backgroundColor: "var(--s4-accent)" }} />
                        <span
                            className="text-[11px] tracking-[0.3em] uppercase"
                            style={{ fontFamily: "var(--font-mono)", color: "var(--s4-accent-text)", opacity: 0.7 }}
                        >
                            Pitwall Comms — Radio Sentiment
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-px rounded-sm overflow-hidden" style={{ backgroundColor: "var(--s4-border)" }}>
                        {[
                            {
                                driver: "VER",
                                team: "Red Bull",
                                msg: "The rear is very loose under braking for Turn 6. I need more front wing, maybe half a turn.",
                                sentiment: "Frustrated",
                                sColor: "var(--s4-negative)",
                                dotColor: "var(--s4-negative)",
                                confidence: 72,
                            },
                            {
                                driver: "NOR",
                                team: "McLaren",
                                msg: "Tyres are starting to come in. The front feels connected now, let\u2019s push this lap.",
                                sentiment: "Confident",
                                sColor: "var(--s4-live)",
                                dotColor: "var(--s4-live)",
                                confidence: 88,
                            },
                            {
                                driver: "LEC",
                                team: "Ferrari",
                                msg: "Getting some oscillation out of Turn 12. Is it the active aero mode switch timing?",
                                sentiment: "Analytical",
                                sColor: "var(--s4-analytical)",
                                dotColor: "var(--s4-analytical)",
                                confidence: 65,
                            },
                        ].map((r) => (
                            <div
                                key={r.driver}
                                className="p-6 md:p-7 group transition-colors"
                                style={{ backgroundColor: "var(--s4-bg)" }}
                            >
                                <div className="flex items-center justify-between mb-5">
                                    <div className="flex items-center gap-3">
                                        <Radio size={14} style={{ color: "var(--s4-text-muted)" }} />
                                        <span className="text-[15px] font-semibold" style={{ color: "var(--s4-text-primary)" }}>{r.driver}</span>
                                        <span className="text-xs" style={{ color: "var(--s4-text-muted)" }}>{r.team}</span>
                                    </div>
                                </div>
                                <p className="mb-5 min-h-16 text-sm leading-relaxed" style={{ color: "var(--s4-text-body)" }}>
                                    &quot;{r.msg}&quot;
                                </p>
                                <div className="flex items-center justify-between pt-4" style={{ borderTop: "1px solid var(--s4-border)" }}>
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: r.dotColor }} />
                                        <span className="text-xs font-medium" style={{ color: r.sColor }}>{r.sentiment}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-14 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--s4-bar-bg)" }}>
                                            <div
                                                className="h-full rounded-full"
                                                style={{ width: `${r.confidence}%`, backgroundColor: "var(--s4-accent)", opacity: 0.6 }}
                                            />
                                        </div>
                                        <span
                                            className="text-[11px]"
                                            style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-muted)" }}
                                        >
                                            {r.confidence}%
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─────────────────────────────────────────────────
          DATA PIPELINE — architecture
      ───────────────────────────────────────────────── */}
            <section id="pipeline" style={{ borderBottom: "1px solid var(--s4-border)" }}>
                <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-14 md:py-20">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">
                        <div>
                            <div className="flex items-center gap-3 mb-8">
                                <div className="h-px w-8" style={{ backgroundColor: "var(--s4-accent)" }} />
                                <span
                                    className="text-[11px] tracking-[0.3em] uppercase"
                                    style={{ fontFamily: "var(--font-mono)", color: "var(--s4-accent-text)", opacity: 0.7 }}
                                >
                                    Processing Pipeline
                                </span>
                            </div>

                            <h2
                                className="text-[clamp(2rem,4.5vw,4rem)] leading-[0.92] mb-6"
                                style={{ fontFamily: "var(--font-display)", letterSpacing: "0.02em", color: "var(--s4-text-primary)" }}
                            >
                                RAW DATA NEVER
                                <br />
                                <span style={{ color: "var(--s4-accent)" }}>TOUCHES</span> THE
                                <br />
                                <span style={{ color: "var(--s4-text-muted)" }}>BROWSER.</span>
                            </h2>

                            <p className="text-sm leading-relaxed mb-10 max-w-md" style={{ color: "var(--s4-text-body)" }}>
                                Server Actions aggregate, down-sample to 1Hz, and cache processed summaries
                                in MongoDB before the client ever makes a request. Sub-100ms load times
                                with zero risk of OpenF1 rate limiting.
                            </p>

                            <div className="space-y-5">
                                {[
                                    { step: "01", label: "Ingest", desc: "OpenF1 /car_data, /laps, /stints, /weather polled post-session" },
                                    { step: "02", label: "Transform", desc: "Server Actions downsample, align by track distance" },
                                    { step: "03", label: "Store", desc: "Lightweight JSON summaries → MongoDB Atlas" },
                                    { step: "04", label: "Infer", desc: "Gemini receives aggregated context + memory documents" },
                                    { step: "05", label: "Learn", desc: "Retrospective accuracy scores feed the next prompt" },
                                ].map((s) => (
                                    <div key={s.step} className="flex items-start gap-4">
                                        <span
                                            className="text-xs font-semibold pt-0.5 shrink-0"
                                            style={{ fontFamily: "var(--font-mono)", color: "var(--s4-accent)", opacity: 0.4 }}
                                        >
                                            {s.step}
                                        </span>
                                        <div>
                                            <span className="text-sm font-semibold" style={{ color: "var(--s4-text-primary)" }}>{s.label}</span>
                                            <span className="text-sm ml-2" style={{ color: "var(--s4-text-secondary)" }}>— {s.desc}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Schema preview */}
                        <div
                            className="p-6 md:p-8 rounded-sm"
                            style={{ fontFamily: "var(--font-mono)", border: "1px solid var(--s4-border-strong)", backgroundColor: "var(--s4-bg-card)" }}
                        >
                            <div className="flex items-center justify-between mb-5">
                                <span className="text-[11px] tracking-widest uppercase" style={{ color: "var(--s4-accent-text)", opacity: 0.6 }}>
                                    predictions_memory
                                </span>
                                <Database size={14} style={{ color: "var(--s4-text-faint)" }} />
                            </div>
                            <pre className="text-[13px] leading-loose overflow-x-auto" style={{ color: "var(--s4-text-secondary)" }}>
                                {`{
  "_id": ObjectId("67a9f3..."),
  "race_id": "2026-AUS-R01",
  "session": "Qualifying",
  "predicted": [
    "VER", "NOR", "PIA",
    "LEC", "HAM"
  ],
  "actual": [
    "VER", "PIA", "NOR",
    "HAM", "LEC"
  ],
  "accuracy": 0.72,
  "retrospective":
    "Under-weighted Piastri
     X-Mode efficiency on
     Albert Park main straight.
     Adjust low-drag circuit
     weighting by +15%."
}`}
                            </pre>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── FOOTER ─── */}
            <footer className="py-8">
                <div className="max-w-[1440px] mx-auto px-5 md:px-10 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                        <div className="h-2 w-8 rounded-full" style={{ backgroundColor: "var(--s4-accent)" }} />
                        <span
                            className="text-xs tracking-widest uppercase"
                            style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-muted)" }}
                        >
                            Sector 4 — Final Iteration
                        </span>
                    </div>
                    <div
                        className="flex gap-8 text-xs tracking-widest uppercase"
                        style={{ fontFamily: "var(--font-mono)", color: "var(--s4-text-faint)" }}
                    >
                        <span>Next.js 16</span>
                        <span>Tailwind v4</span>
                        <span>Gemini AI</span>
                        <span>MongoDB Atlas</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
