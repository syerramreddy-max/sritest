"use client";

import { AlertTriangle, CheckCircle2, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useEncounterStore } from "@/store/encounterStore";
import type { CareGap } from "@/lib/types";
import { cn } from "@/lib/utils";

function CareGapCard({ gap }: { gap: CareGap }) {
  const stageCareGapOrder = useEncounterStore((s) => s.stageCareGapOrder);
  const satisfied = gap.status === "satisfied";

  const handleStage = () => {
    const referral = stageCareGapOrder(gap);
    toast.success(`${referral.name} staged in DRAFT status`, {
      description: `Closing care gap "${gap.measure}". Added to CPOE as an unsigned DRAFT for clinician review & signature.`,
    });
  };

  return (
    <div
      className={cn(
        "rounded-lg border p-3 shadow-sm transition-colors",
        satisfied
          ? "border-clinical-low/30 bg-clinical-low/5"
          : "border-clinical-high/30 bg-clinical-high/5 animate-pulse-ring",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          {satisfied ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-clinical-low" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-clinical-high" />
          )}
          <div className="leading-tight">
            <div className="text-sm font-semibold">{gap.measure}</div>
            <div className="mt-0.5 flex items-center gap-1.5">
              <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                {gap.type}
              </Badge>
              <Badge
                variant={satisfied ? "low" : "high"}
                className="h-4 px-1.5 text-[10px] capitalize"
              >
                {gap.status}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3">
        {satisfied ? (
          <div className="flex items-center gap-1.5 text-xs font-medium text-clinical-low">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Order staged (Draft) — gap addressed
          </div>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className="w-full border-clinical-high/40 text-clinical-high hover:bg-clinical-high/10 hover:text-clinical-high"
            onClick={handleStage}
          >
            <Plus className="h-3.5 w-3.5" />
            {gap.action_available} (Draft)
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * CDS Alerts: floating care-gap cards with 1-click "Stage Order" (Draft only).
 */
export function CdsAlerts() {
  const careGaps = useEncounterStore((s) => s.encounter.care_gaps);

  if (careGaps.length === 0) {
    return (
      <div className="flex flex-col items-center gap-1.5 rounded-lg border border-dashed py-8 text-center">
        <CheckCircle2 className="h-6 w-6 text-clinical-low/60" />
        <p className="text-sm text-muted-foreground">No open care gaps.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {careGaps.map((gap) => (
        <CareGapCard key={gap.id} gap={gap} />
      ))}
    </div>
  );
}
