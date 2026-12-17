import type { PlanId } from "./types";

/** Ograničenja paketa (isti brojevi kao na stranici s cijenama). */
export interface PlanLimits { outlets: number; dishes: number; photoOcr: boolean }

export const PLAN_LIMITS: Record<PlanId, PlanLimits> = {
  free: { outlets: 1, dishes: 25, photoOcr: false },
  restoran: { outlets: 2, dishes: Infinity, photoOcr: true },
  hotel: { outlets: 4, dishes: Infinity, photoOcr: true },
};

export const planLimits = (plan: PlanId | undefined): PlanLimits => PLAN_LIMITS[plan ?? "free"] ?? PLAN_LIMITS.free;
export const canAddDish = (plan: PlanId | undefined, count: number) => count < planLimits(plan).dishes;
export const canEnableOutlet = (plan: PlanId | undefined, enabledCount: number) => enabledCount < planLimits(plan).outlets;

export const planShort = (plan: PlanId | undefined): string => ({ free: "Besplatno", restoran: "Restoran", hotel: "Hotel" })[plan ?? "free"] ?? "Besplatno";
