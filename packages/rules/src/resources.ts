/**
 * Lazy resource accrual.
 *
 * Resources are not ticked every second. A town stores its amounts and the
 * time they were last settled; the current amount is computed from the
 * production rate whenever it is read or changed.
 *
 * Rule (Caleb, 12 Dec 2026): when the warehouse is full the overflow is lost.
 */

export const RESOURCES = ["wood", "brick", "iron"] as const;
export type Resource = (typeof RESOURCES)[number];
export type ResourceAmounts = Record<Resource, number>;

export interface ResourceState {
  amounts: ResourceAmounts;
  /** Milliseconds since the epoch when `amounts` were last settled. */
  settledAt: number;
}

export interface SettleResult extends ResourceState {
  /** Amount produced that did not fit in the warehouse and was lost. */
  wasted: ResourceAmounts;
}

const MS_PER_HOUR = 3_600_000;

/**
 * Bring resources forward to `now`.
 * @param perHour production per hour for each resource
 * @param capacity warehouse capacity per resource
 */
export function settleResources(
  state: ResourceState,
  perHour: ResourceAmounts,
  capacity: number,
  now: number,
): SettleResult {
  if (now < state.settledAt) throw new RangeError("cannot settle resources backwards in time");
  const hours = (now - state.settledAt) / MS_PER_HOUR;
  const amounts = {} as ResourceAmounts;
  const wasted = {} as ResourceAmounts;
  for (const r of RESOURCES) {
    const current = state.amounts[r];
    const produced = perHour[r] * hours;
    // Already above capacity (e.g. capacity shrank): keep what is there, add nothing.
    const room = Math.max(0, capacity - current);
    const added = Math.min(produced, room);
    amounts[r] = current + added;
    wasted[r] = produced - added;
  }
  return { amounts, settledAt: now, wasted };
}

/** True when a resource is at the warehouse limit (the UI shows it in red). */
export function isFull(amount: number, capacity: number): boolean {
  return amount >= capacity;
}

/** Whole units the player can spend right now (amounts are kept as fractions). */
export function spendable(amounts: ResourceAmounts): ResourceAmounts {
  return { wood: Math.floor(amounts.wood), brick: Math.floor(amounts.brick), iron: Math.floor(amounts.iron) };
}
