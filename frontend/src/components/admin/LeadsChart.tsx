"use client";

import { WHAT_WE_DO_CONTENT, type VisualMode } from "@/data/site-content";
import type { AdminDashboardStats } from "@/lib/admin-types";

interface LeadsChartProps {
  stats: AdminDashboardStats;
  mode: VisualMode;
}

const SERVICE_LABEL_MAP = new Map<string, string>(
  WHAT_WE_DO_CONTENT.services.map((s) => [s.id, s.title])
);

export function LeadsChart({ stats, mode }: LeadsChartProps) {
  const isBawaal = mode === "bawaal";
  const maxDayCount = Math.max(1, ...stats.last_30_days.map((d) => d.count));
  const maxServiceCount = Math.max(
    1,
    ...stats.top_services.map((s) => s.count)
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* 30-Day Leads Bar Chart */}
      <section
        className={`poster-shadow-sm border-2 p-4 sm:p-5 lg:col-span-7 ${
          isBawaal
            ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
            : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D]"
        }`}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-mono-label text-xs font-extrabold uppercase tracking-widest">
            Leads — Last 30 Days
          </h2>
          <span className="font-mono-label text-xs opacity-70">
            Peak: {Math.max(0, ...stats.last_30_days.map((d) => d.count))}/day
          </span>
        </div>

        <svg
          viewBox="0 0 600 130"
          className="h-32 w-full"
          role="img"
          aria-label="Bar chart of leads submitted over the last 30 days"
        >
          <line
            x1="0"
            y1="108"
            x2="600"
            y2="108"
            stroke={isBawaal ? "#F4F1EA" : "#0B0B0D"}
            strokeOpacity="0.25"
            strokeWidth="1.5"
          />
          {stats.last_30_days.map((day, idx) => {
            const barWidth = 14;
            const gap = 6;
            const x = idx * (barWidth + gap) + 3;
            const barHeight =
              day.count === 0 ? 3 : Math.max(10, (day.count / maxDayCount) * 96);
            const y = 108 - barHeight;
            return (
              <g key={day.date}>
                <title>{`${day.date}: ${day.count} lead(s)`}</title>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={
                    day.count === 0
                      ? isBawaal
                        ? "#2F2F37"
                        : "#E5E1D8"
                      : "#FF3B1D"
                  }
                  stroke={isBawaal ? "#F4F1EA" : "#0B0B0D"}
                  strokeWidth={day.count === 0 ? "0" : "1"}
                />
              </g>
            );
          })}
          <text
            x="3"
            y="125"
            fontSize="10"
            fill={isBawaal ? "#C9C5BC" : "#52525B"}
            fontFamily="monospace"
          >
            {stats.last_30_days[0]?.date.slice(5) ?? ""}
          </text>
          <text
            x="597"
            y="125"
            fontSize="10"
            textAnchor="end"
            fill={isBawaal ? "#C9C5BC" : "#52525B"}
            fontFamily="monospace"
          >
            {stats.last_30_days[stats.last_30_days.length - 1]?.date.slice(5) ??
              "Today"}
          </text>
        </svg>
      </section>

      {/* Most-Requested Services */}
      <section
        className={`poster-shadow-sm border-2 p-4 sm:p-5 lg:col-span-5 ${
          isBawaal
            ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
            : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D]"
        }`}
      >
        <h2 className="font-mono-label mb-3 text-xs font-extrabold uppercase tracking-widest">
          Most-Requested Services
        </h2>

        {stats.top_services.length === 0 ? (
          <p className="text-xs opacity-65">No service requests yet.</p>
        ) : (
          <ul className="space-y-2.5">
            {stats.top_services.slice(0, 5).map((item) => {
              const pct = Math.max(8, Math.round((item.count / maxServiceCount) * 100));
              return (
                <li key={item.service} className="text-xs">
                  <div className="mb-1 flex items-center justify-between gap-2 font-bold">
                    <span className="truncate">
                      {SERVICE_LABEL_MAP.get(item.service) ?? item.service}
                    </span>
                    <span className="font-mono-label shrink-0">
                      {item.count}
                    </span>
                  </div>
                  <div
                    className={`h-2.5 w-full border ${
                      isBawaal
                        ? "border-[#F4F1EA]/30 bg-[#141418]"
                        : "border-[#0B0B0D] bg-[#F4F1EA]"
                    }`}
                  >
                    <div
                      className="h-full bg-[#FFD100]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
