import type { VisualMode } from "@/data/site-content";

interface TornPosterDividerProps {
  topColor: string;
  bottomColor: string;
  mode: VisualMode;
  showTape?: boolean;
}

export function TornPosterDivider({
  topColor,
  bottomColor,
  mode,
  showTape = true,
}: TornPosterDividerProps) {
  const isBawaal = mode === "bawaal";

  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden select-none"
      style={{ backgroundColor: topColor }}
    >
      {showTape && (
        <>
          <span
            className="pointer-events-none absolute left-[10%] top-1 z-10 hidden h-4 w-16 -rotate-3 border border-[#0B0B0D]/40 bg-[#FF3B1D]/90 sm:block"
            style={{ opacity: 0.9 }}
          />
          <span
            className={`pointer-events-none absolute right-[14%] top-1 z-10 hidden h-4 w-14 rotate-3 border sm:block ${
              isBawaal
                ? "border-[#F4F1EA]/40 bg-[#0057FF]/85"
                : "border-[#0B0B0D]/40 bg-[#0057FF]/85"
            }`}
          />
        </>
      )}

      <svg
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        className="block h-7 w-full sm:h-10"
      >
        <path
          d="M0,18 L36,29 L74,14 L118,32 L156,16 L204,35 L248,15 L292,28 L338,12 L386,31 L430,17 L478,34 L526,14 L574,29 L620,11 L668,32 L714,16 L760,34 L808,13 L854,30 L902,15 L950,33 L996,14 L1044,31 L1090,12 L1138,34 L1186,16 L1234,30 L1282,13 L1330,32 L1378,15 L1414,27 L1440,18 L1440,48 L0,48 Z"
          fill={bottomColor}
        />
        <path
          d="M0,18 L36,29 L74,14 L118,32 L156,16 L204,35 L248,15 L292,28 L338,12 L386,31 L430,17 L478,34 L526,14 L574,29 L620,11 L668,32 L714,16 L760,34 L808,13 L854,30 L902,15 L950,33 L996,14 L1044,31 L1090,12 L1138,34 L1186,16 L1234,30 L1282,13 L1330,32 L1378,15 L1414,27 L1440,18"
          fill="none"
          stroke={isBawaal ? "#FF3B1D" : "#0B0B0D"}
          strokeWidth="2.5"
        />
      </svg>
    </div>
  );
}
