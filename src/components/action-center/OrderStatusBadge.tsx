import { FilePlus2, Inbox } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/lib/types";

/**
 * Status pill for a CPOE order.
 *
 * SAFETY: both states are unsigned. "draft" = sitting in SteerNotes; "staged" =
 * pushed to the EHR inbox AS A DRAFT awaiting a licensed clinician's signature.
 * We never render a "signed"/"active" state.
 */
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  if (status === "staged") {
    return (
      <Badge variant="staged" title="Staged in EHR as an unsigned DRAFT order">
        <Inbox className="h-3 w-3" />
        Staged · Draft
      </Badge>
    );
  }
  return (
    <Badge variant="draft" title="Draft — not yet staged">
      <FilePlus2 className="h-3 w-3" />
      Draft
    </Badge>
  );
}
