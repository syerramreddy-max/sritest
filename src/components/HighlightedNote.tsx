"use client";

import * as React from "react";

import type { NoteHighlight } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useEncounterStore } from "@/store/encounterStore";

interface Segment {
  text: string;
  highlight?: NoteHighlight;
}

/** Split note text into plain + highlighted segments (non-overlapping matches). */
function segmentText(text: string, highlights: NoteHighlight[]): Segment[] {
  type Range = { start: number; end: number; highlight: NoteHighlight };
  const ranges: Range[] = [];

  for (const h of highlights) {
    const idx = text.indexOf(h.text_to_highlight);
    if (idx === -1) continue;
    ranges.push({ start: idx, end: idx + h.text_to_highlight.length, highlight: h });
  }
  ranges.sort((a, b) => a.start - b.start);

  const segments: Segment[] = [];
  let cursor = 0;
  for (const r of ranges) {
    if (r.start < cursor) continue; // skip overlaps
    if (r.start > cursor) segments.push({ text: text.slice(cursor, r.start) });
    segments.push({ text: text.slice(r.start, r.end), highlight: r.highlight });
    cursor = r.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) });
  return segments;
}

/**
 * Renders the AI note with clickable, colour-coded highlights that cross-link to
 * the Action Center (ICD justifications and CDI nudges).
 */
export function HighlightedNote({
  text,
  highlights,
}: {
  text: string;
  highlights: NoteHighlight[];
}) {
  const activeHighlightId = useEncounterStore((s) => s.activeHighlightId);
  const setActiveHighlight = useEncounterStore((s) => s.setActiveHighlight);

  const segments = React.useMemo(
    () => segmentText(text, highlights),
    [text, highlights],
  );

  return (
    <p className="whitespace-pre-wrap text-[15px] leading-8 text-foreground/90">
      {segments.map((seg, i) => {
        if (!seg.highlight) return <React.Fragment key={i}>{seg.text}</React.Fragment>;
        const kind = seg.highlight.justifies === "CDI_Nudge" ? "cdi" : "icd";
        const active = activeHighlightId === seg.highlight.id;
        return (
          <span
            key={i}
            className="note-highlight"
            data-kind={kind}
            data-active={active}
            title={
              kind === "icd"
                ? `Justifies ICD-10: ${seg.highlight.justifies}`
                : "Clinical Documentation Improvement opportunity"
            }
            onMouseEnter={() => setActiveHighlight(seg.highlight!.id)}
            onMouseLeave={() => setActiveHighlight(null)}
            onClick={() => setActiveHighlight(seg.highlight!.id)}
          >
            {seg.text}
          </span>
        );
      })}
    </p>
  );
}

/** Static legend explaining the highlight colours. */
export function HighlightLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <span className={cn("h-2.5 w-2.5 rounded-sm bg-clinical-info/40")} />
        Supports coded diagnosis
      </span>
      <span className="flex items-center gap-1.5">
        <span className={cn("h-2.5 w-2.5 rounded-sm bg-clinical-moderate/40")} />
        Documentation opportunity
      </span>
    </div>
  );
}
