"use client";

import * as React from "react";
import { FlaskConical, Pill, Send, Stethoscope, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { OrderStatusBadge } from "@/components/action-center/OrderStatusBadge";
import { useEncounterStore } from "@/store/encounterStore";
import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

interface OrderRow {
  id: string;
  status: OrderStatus;
  primary: string;
  secondary: string;
  icon: React.ReactNode;
  group: string;
}

function OrderLine({ row }: { row: OrderRow }) {
  const orderSelection = useEncounterStore((s) => s.orderSelection);
  const toggleOrderSelection = useEncounterStore((s) => s.toggleOrderSelection);
  const staged = row.status === "staged";
  const checked = staged ? true : !!orderSelection[row.id];

  return (
    <li
      className={cn(
        "flex items-start gap-3 rounded-md border p-2.5 transition-colors",
        staged ? "border-clinical-low/30 bg-clinical-low/5" : "hover:bg-muted/40",
      )}
    >
      <Checkbox
        className="mt-0.5"
        checked={checked}
        disabled={staged}
        onCheckedChange={() => toggleOrderSelection(row.id)}
        aria-label={`Select ${row.primary}`}
      />
      <div className="flex flex-1 items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 text-muted-foreground">{row.icon}</span>
          <div className="leading-tight">
            <div className="text-sm font-medium">{row.primary}</div>
            <div className="text-xs text-muted-foreground">{row.secondary}</div>
          </div>
        </div>
        <OrderStatusBadge status={row.status} />
      </div>
    </li>
  );
}

/**
 * CPOE staging pane. Checkbox list of extracted meds / labs / referrals with a
 * primary "Stage in EHR (Draft)" action.
 *
 * SAFETY: staging only ever creates DRAFT orders. There is no sign action.
 */
export function PendingOrders() {
  const encounter = useEncounterStore((s) => s.encounter);
  const orderSelection = useEncounterStore((s) => s.orderSelection);
  const stageSelected = useEncounterStore((s) => s.stageSelected);

  const { medications, labs, referrals } = encounter.cpoe_staging;

  const rows: OrderRow[] = [
    ...medications.map((m) => ({
      id: m.id,
      status: m.status,
      primary: m.name,
      secondary: `${m.dose} · ${m.route} · ${m.frequency}`,
      icon: <Pill className="h-4 w-4" />,
      group: "Medications",
    })),
    ...labs.map((l) => ({
      id: l.id,
      status: l.status,
      primary: l.name,
      secondary: `LOINC ${l.loinc}`,
      icon: <FlaskConical className="h-4 w-4" />,
      group: "Labs",
    })),
    ...referrals.map((r) => ({
      id: r.id,
      status: r.status,
      primary: r.name,
      secondary: r.reason,
      icon: <Stethoscope className="h-4 w-4" />,
      group: "Referrals",
    })),
  ];

  const groups = ["Medications", "Labs", "Referrals"];

  const selectedDraftCount = rows.filter(
    (r) => r.status !== "staged" && orderSelection[r.id],
  ).length;

  const handleStage = () => {
    const staged = stageSelected();
    if (staged.length === 0) {
      toast.warning("No orders selected", {
        description: "Select at least one draft order to stage.",
      });
      return;
    }
    toast.success(`${staged.length} order(s) staged in DRAFT status`, {
      description: `Pushed to the EHR as unsigned DRAFTS for clinician review & signature: ${staged.join(", ")}.`,
    });
  };

  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {groups.map((g) => {
          const groupRows = rows.filter((r) => r.group === g);
          if (groupRows.length === 0) return null;
          return (
            <li key={g}>
              <div className="mb-1.5 flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {g}
                </span>
                <span className="text-[11px] text-muted-foreground/60">
                  {groupRows.length}
                </span>
              </div>
              <ul className="space-y-2">
                {groupRows.map((row) => (
                  <OrderLine key={row.id} row={row} />
                ))}
              </ul>
            </li>
          );
        })}
      </ul>

      <div className="rounded-md border border-clinical-moderate/30 bg-clinical-moderate/5 p-2.5">
        <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clinical-moderate" />
          <span>
            SteerNotes stages orders as <strong>unsigned DRAFTS</strong> only.
            A licensed clinician must review and sign every order in the EHR.
            SteerNotes never signs or activates orders.
          </span>
        </p>
      </div>

      <Button className="w-full" onClick={handleStage} disabled={selectedDraftCount === 0}>
        <Send className="h-4 w-4" />
        Stage in EHR (Draft)
        {selectedDraftCount > 0 && (
          <Badge
            variant="secondary"
            className="ml-1 h-5 bg-primary-foreground/20 text-primary-foreground"
          >
            {selectedDraftCount}
          </Badge>
        )}
      </Button>
    </div>
  );
}
