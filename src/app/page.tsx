import Link from "next/link";
import { Activity, ArrowRight, Database, Radio, ShieldCheck } from "lucide-react";

import { getConfiguredEnvStatus } from "@/lib/env";

const tickerItems = [
  "Phase 1 Active",
  "MongoDB Pooling Ready",
  "OpenF1 Retry Logic Ready",
  "Health Route Online",
  "Design Tokens Extracted",
];

const phaseOneCards = [
  {
    icon: Database,
    title: "MongoDB Layer",
    description: "Connection pooling and collection schemas are wired for Atlas-backed race data.",
  },
  {
    icon: Radio,
    title: "OpenF1 Client",
    description: "Shared client now handles `sessions`, `laps`, and `stints` with retries and rate limiting.",
  },
  {
    icon: ShieldCheck,
    title: "Health Checks",
    description: "A dedicated route verifies database availability and OpenF1 reachability in one place.",
  },
];

export default function Home() {
  const envStatus = getConfiguredEnvStatus();

  const envCards = [
    {
      label: "MONGODB_URI",
      value: envStatus.mongodbConfigured ? "Configured" : "Missing",
      ready: envStatus.mongodbConfigured,
    },
    {
      label: "GEMINI_API_KEY",
      value: envStatus.geminiConfigured ? "Configured" : "Missing",
      ready: envStatus.geminiConfigured,
    },
    {
      label: "OPENF1_BASE_URL",
      value: envStatus.openF1BaseUrl,
      ready: true,
    },
  ];

  return (
    <div className="s4-shell overflow-x-hidden">
      <div className="overflow-hidden border-b border-border py-2.5">
        <div className="s4-marquee flex whitespace-nowrap gap-10">
          {[0, 1].map((index) => (
            <div
              key={index}
              className="s4-font-mono flex shrink-0 gap-10 text-[11px] uppercase tracking-[0.15em]"
              style={{ color: "var(--s4-text-muted)" }}
            >
              {tickerItems.map((item) => (
                <span key={`${index}-${item}`} className="flex items-center gap-3">
                  <span>{item}</span>
                  <span style={{ color: "var(--s4-accent)", opacity: 0.6 }}>●</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <nav
        className="sticky top-0 z-40 backdrop-blur-lg"
        style={{
          backgroundColor: "var(--s4-nav-bg)",
          borderBottom: "1px solid var(--s4-border)",
        }}
      >
        <div className="s4-container flex items-center justify-between py-4">
          <div className="flex items-center gap-4">
            <div className="h-2 w-8" style={{ backgroundColor: "var(--s4-accent)" }} />
            <span
              className="text-sm font-semibold uppercase tracking-[0.12em]"
              style={{ color: "var(--s4-text-primary)" }}
            >
              Sector 4
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/prototypes/final" className="s4-button s4-button-secondary">
              Prototype
            </Link>
            <Link href="/api/health" className="s4-button s4-button-primary">
              Health Route
            </Link>
          </div>
        </div>
      </nav>

      <section className="s4-section relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span
            className="s4-font-display text-[clamp(5rem,22vw,18rem)] leading-none"
            style={{ color: "var(--s4-ghost-text)", letterSpacing: "0.05em" }}
          >
            PLUMBING
          </span>
        </div>

        <div className="s4-container relative z-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <span className="s4-section-label mb-8">Phase 1 Implementation</span>
              <h1
                className="s4-font-display mb-8 text-[clamp(3.5rem,10vw,8rem)] uppercase"
                style={{
                  color: "var(--s4-text-primary)",
                  letterSpacing: "0.02em",
                  lineHeight: "0.9",
                }}
              >
                Sector 4
                <br />
                <span style={{ color: "var(--s4-accent)" }}>Plumbing</span>
              </h1>
              <p
                className="max-w-lg text-sm leading-[1.7] md:text-base"
                style={{ color: "var(--s4-text-body)" }}
              >
                The app foundation now carries the Sector 4 font stack, shared design tokens,
                MongoDB models, an OpenF1 client, and a connectivity endpoint for the data layer.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-px lg:col-span-5" style={{ backgroundColor: "var(--s4-border)" }}>
              {envCards.map((item) => (
                <div key={item.label} className="s4-card-hover px-6 py-5" style={{ backgroundColor: "var(--s4-bg)" }}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="s4-data-label">{item.label}</span>
                    <Activity size={14} style={{ color: item.ready ? "var(--s4-live)" : "var(--s4-negative)" }} />
                  </div>
                  <div
                    className="s4-font-mono text-sm leading-relaxed"
                    style={{ color: item.ready ? "var(--s4-text-primary)" : "var(--s4-negative)" }}
                  >
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="s4-section">
        <div className="s4-container">
          <div className="mb-10 flex items-center justify-between gap-4">
            <span className="s4-section-label">Foundation Status</span>
            <span className="s4-font-mono text-[11px] uppercase tracking-[0.15em]" style={{ color: "var(--s4-text-muted)" }}>
              Next.js 16 App Router
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {phaseOneCards.map((card) => (
              <article key={card.title} className="s4-card s4-card-hover p-6 md:p-8">
                <div className="mb-6 flex items-center justify-between">
                  <card.icon size={18} style={{ color: "var(--s4-text-faint)" }} />
                  <span className="s4-data-label">Implemented</span>
                </div>
                <h2
                  className="s4-font-display mb-4 text-[2rem] uppercase"
                  style={{
                    color: "var(--s4-text-primary)",
                    letterSpacing: "0.04em",
                    lineHeight: "0.92",
                  }}
                >
                  {card.title}
                </h2>
                <p className="max-w-lg text-sm leading-[1.7]" style={{ color: "var(--s4-text-body)" }}>
                  {card.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/prototypes/final" className="s4-button s4-button-primary">
              View Prototype
              <ArrowRight size={16} />
            </Link>
            <Link href="/api/health" className="s4-button s4-button-secondary">
              Inspect Service Health
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
