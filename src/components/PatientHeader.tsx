"use client";

import { Activity, HeartPulse, ShieldAlert, User } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { SETTING_LABELS } from "@/lib/mockData";
import type { CareSetting } from "@/lib/types";
import { useEncounterStore } from "@/store/encounterStore";
import { cn } from "@/lib/utils";

const SETTINGS: CareSetting[] = [
  "Emergency_Room",
  "Urgent_Care",
  "Inpatient",
  "Specialty",
];

/**
 * Top header: patient info banner + care-setting selector.
 * Changing the setting drives context-aware tabs and billing downstream.
 */
export function PatientHeader() {
  const patient = useEncounterStore((s) => s.patient);
  const encounter = useEncounterStore((s) => s.encounter);
  const setting = useEncounterStore((s) => s.setting);
  const setSetting = useEncounterStore((s) => s.setSetting);

  const risk = encounter.clinical_note.mdm_risk;

  return (
    <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:px-6">
        {/* Brand + patient */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-tight">SteerNotes</span>
              <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                v2.0
              </Badge>
            </div>
            <span className="text-[11px] text-muted-foreground">
              Active Clinical Intelligence
            </span>
          </div>

          <div className="mx-2 hidden h-9 w-px bg-border sm:block" />

          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
              <User className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">{patient.name}</span>
                <span className="text-xs text-muted-foreground">
                  {patient.age}yo {patient.sex}
                </span>
              </div>
              <span className="font-mono text-[11px] text-muted-foreground">
                MRN: {patient.mrn}
              </span>
            </div>
          </div>
        </div>

        {/* Risk + setting selector */}
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "hidden items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium sm:flex",
              risk === "high" && "border-clinical-high/30 bg-clinical-high/10 text-clinical-high",
              risk === "moderate" &&
                "border-clinical-moderate/30 bg-clinical-moderate/10 text-clinical-moderate",
              risk === "low" && "border-clinical-low/30 bg-clinical-low/10 text-clinical-low",
            )}
          >
            {risk === "high" ? (
              <ShieldAlert className="h-3.5 w-3.5" />
            ) : (
              <Activity className="h-3.5 w-3.5" />
            )}
            MDM Risk: <span className="capitalize">{risk}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-medium text-muted-foreground md:inline">
              Care Setting
            </span>
            <Select
              value={setting}
              onValueChange={(v) => setSetting(v as CareSetting)}
            >
              <SelectTrigger className="h-9 w-[180px] font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SETTINGS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {SETTING_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </header>
  );
}
