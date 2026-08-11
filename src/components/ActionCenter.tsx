"use client";

import { ClipboardList, Receipt, ShieldAlert, Zap } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { PendingOrders } from "@/components/action-center/PendingOrders";
import { Level2Biller } from "@/components/action-center/Level2Biller";
import { CdsAlerts } from "@/components/action-center/CdsAlerts";
import { useEncounterStore } from "@/store/encounterStore";

/**
 * Right Pane (~40%): the Action Center. Accordion sections for CPOE staging,
 * Level 2 billing, and CDS care-gap alerts.
 */
export function ActionCenter() {
  const encounter = useEncounterStore((s) => s.encounter);

  const { medications, labs, referrals } = encounter.cpoe_staging;
  const orderCount = medications.length + labs.length + referrals.length;
  const openGaps = encounter.care_gaps.filter((g) => g.status !== "satisfied").length;

  return (
    <section className="flex h-full min-h-0 flex-col border-l bg-muted/20">
      <div className="flex items-center gap-2 border-b bg-card px-4 py-3">
        <Zap className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-semibold">Action Center</h2>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2">
        <Accordion
          type="multiple"
          defaultValue={["orders", "biller", "cds"]}
          className="w-full"
        >
          <AccordionItem value="orders">
            <AccordionTrigger>
              <span className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-primary" />
                Pending Orders (CPOE)
                <Badge variant="secondary" className="ml-1">
                  {orderCount}
                </Badge>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <PendingOrders />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="biller">
            <AccordionTrigger>
              <span className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-primary" />
                Level 2 Biller
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <Level2Biller />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="cds" className="border-b-0">
            <AccordionTrigger>
              <span className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-primary" />
                CDS Alerts
                {openGaps > 0 && (
                  <Badge variant="high" className="ml-1">
                    {openGaps} open
                  </Badge>
                )}
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <CdsAlerts />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
}
