"use client";

import { Lightbulb, Link2, Receipt } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { deriveEmCode, type MdmLevel } from "@/lib/billing";
import { useEncounterStore } from "@/store/encounterStore";
import { cn } from "@/lib/utils";

const LEVEL_VARIANT: Record<MdmLevel, "high" | "moderate" | "low" | "info"> = {
  high: "high",
  moderate: "moderate",
  low: "low",
  straightforward: "info",
};

function DriverPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center rounded-md border bg-muted/30 px-2 py-1.5">
      <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className="text-xs font-semibold capitalize">{value}</span>
    </div>
  );
}

/**
 * Level 2 Biller: deterministic E&M code, ICD-10 diagnoses, CPTs, and CDI nudges.
 * Codes and nudges cross-link to their justifying spans in the note pane.
 */
export function Level2Biller() {
  const encounter = useEncounterStore((s) => s.encounter);
  const setting = useEncounterStore((s) => s.setting);
  const setActiveHighlight = useEncounterStore((s) => s.setActiveHighlight);
  const activeHighlightId = useEncounterStore((s) => s.activeHighlightId);

  const biller = encounter.level_2_biller;
  const em = deriveEmCode(setting, biller.em_code_variables);

  return (
    <div className="space-y-4">
      {/* E&M code */}
      <div className="rounded-lg border bg-gradient-to-br from-primary/5 to-transparent p-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              <Receipt className="h-3.5 w-3.5" />
              Suggested E&M
            </div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold tracking-tight">
                {em.code}
              </span>
              <Badge variant={LEVEL_VARIANT[em.level]} className="capitalize">
                {em.level} MDM
              </Badge>
            </div>
            <div className="text-[11px] text-muted-foreground">{em.family}</div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <DriverPill label="Problems" value={biller.em_code_variables.problems} />
          <DriverPill label="Data" value={biller.em_code_variables.data} />
          <DriverPill label="Risk" value={biller.em_code_variables.risk} />
        </div>

        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          {em.rationale}
        </p>
      </div>

      {/* ICD-10 */}
      <div>
        <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          ICD-10-CM
        </h4>
        <ul className="space-y-1.5">
          {biller.icd_10_cm.map((icd) => {
            const linked = !!icd.highlight_id;
            const active = activeHighlightId && icd.highlight_id === activeHighlightId;
            return (
              <li
                key={icd.code}
                className={cn(
                  "flex items-center gap-2 rounded-md border p-2 text-sm transition-colors",
                  linked && "cursor-pointer hover:bg-muted/50",
                  active && "border-primary/50 bg-accent",
                )}
                onMouseEnter={() =>
                  icd.highlight_id && setActiveHighlight(icd.highlight_id)
                }
                onMouseLeave={() => setActiveHighlight(null)}
              >
                <Badge variant="info" className="font-mono">
                  {icd.code}
                </Badge>
                <span className="flex-1 text-foreground/90">{icd.description}</span>
                {linked && (
                  <Link2
                    className="h-3.5 w-3.5 text-muted-foreground/60"
                    aria-label="Linked to note"
                  />
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* CPT */}
      {biller.cpt && biller.cpt.length > 0 && (
        <div>
          <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            CPT / Procedures
          </h4>
          <ul className="space-y-1.5">
            {biller.cpt.map((c) => (
              <li
                key={c.code}
                className="flex items-center gap-2 rounded-md border p-2 text-sm"
              >
                <Badge variant="secondary" className="font-mono">
                  {c.code}
                </Badge>
                <span className="flex-1 text-foreground/90">{c.description}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* CDI nudges */}
      {biller.cdi_nudges.length > 0 && (
        <div>
          <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            CDI Nudges
          </h4>
          <ul className="space-y-1.5">
            {biller.cdi_nudges.map((nudge, i) => {
              const active =
                activeHighlightId && nudge.highlight_id === activeHighlightId;
              return (
                <li
                  key={i}
                  className={cn(
                    "flex items-start gap-2 rounded-md border border-clinical-moderate/30 bg-clinical-moderate/5 p-2 text-sm transition-colors",
                    nudge.highlight_id && "cursor-pointer",
                    active && "ring-2 ring-clinical-moderate/40",
                  )}
                  onMouseEnter={() =>
                    nudge.highlight_id && setActiveHighlight(nudge.highlight_id)
                  }
                  onMouseLeave={() => setActiveHighlight(null)}
                >
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-clinical-moderate" />
                  <span className="text-foreground/90">{nudge.text}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
