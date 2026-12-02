// GarageBuddy job semantics on top of bayflow bookings. Pure functions, no I/O.
// Money is integer pesewas (GHS minor units). Callers must pass pesewas.
import type { BookingStatus } from "@prisma/client";

export type JobStatus = "NEW" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

/** GarageBuddy JobStatus (New / InProgress / Completed / Cancelled), derived from BookingStatus. */
export const JOB_STATUS_OF: Record<BookingStatus, JobStatus> = {
  PENDING: "NEW",
  CONFIRMED: "NEW",
  ASSIGNED: "IN_PROGRESS",
  INSPECTING: "IN_PROGRESS",
  ESTIMATE_REVIEW: "IN_PROGRESS",
  AWAITING_CUSTOMER: "IN_PROGRESS",
  ESTIMATE_APPROVED: "IN_PROGRESS",
  ESTIMATE_REJECTED: "IN_PROGRESS",
  PARTS_PENDING: "IN_PROGRESS",
  PARTS_ORDERED: "IN_PROGRESS",
  PARTS_READY: "IN_PROGRESS",
  IN_REPAIR: "IN_PROGRESS",
  QC_PENDING: "IN_PROGRESS",
  QC_IN_PROGRESS: "IN_PROGRESS",
  READY_FOR_PICKUP: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

export type JobLine = {
  qty: number;
  unitCost: number; // pesewas per unit, what the customer pays
  discount: number; // pesewas, total for the line
  costPrice?: number | null; // pesewas per unit, what the shop paid
};

/** qty * unitCost - discount, never below zero. */
export function lineTotal(line: JobLine): number {
  return Math.max(0, line.qty * line.unitCost - line.discount);
}

/** Sum of line totals. Margin is only counted on lines that have a cost price. */
export function jobTotals(lines: JobLine[]) {
  let subtotal = 0;
  let discount = 0;
  let total = 0;
  let cost = 0;
  let costedRevenue = 0;
  for (const l of lines) {
    const t = lineTotal(l);
    subtotal += l.qty * l.unitCost;
    discount += Math.min(l.discount, l.qty * l.unitCost);
    total += t;
    if (l.costPrice != null) {
      cost += l.qty * l.costPrice;
      costedRevenue += t;
    }
  }
  return { subtotal, discount, total, margin: costedRevenue - cost };
}
