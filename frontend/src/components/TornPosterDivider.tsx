import type { VisualMode } from "@/data/site-content";

interface TornPosterDividerProps {
  topColor: string;
  bottomColor: string;
  mode: VisualMode;
  showTape?: boolean;
}

/**
 * Clean straight section divider (replaces the previous zig-zag torn edge everywhere).
 */
export function TornPosterDivider({
  bottomColor,
  mode,
}: TornPosterDividerProps) {
  const isBawaal = mode === "bawaal";

  return (
    <div
      aria-hidden="true"
      className="w-full select-none"
      style={{
        height: 2,
        backgroundColor: isBawaal ? "#FF3B1D" : "#0B0B0D",
        borderBottomColor: bottomColor,
      }}
    />
  );
}
