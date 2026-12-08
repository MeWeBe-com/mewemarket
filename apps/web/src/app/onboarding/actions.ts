"use server";
import { PLANS, recordSignupSource } from "@mewe/core";
import { requireWorkspace } from "@/lib/session";

/**
 * Called once by the onboarding form right after the workspace is created. Only the owner's own new workspace
 * is touched, the values are checked against fixed lists, and a failure never blocks onboarding.
 */
export async function recordSignupSourceAction(slug: string, source: { app?: string; plan?: string; interval?: string }) {
  try {
    const { workspace, role } = await requireWorkspace(slug);
    if (role !== "owner") return;
    const app = source.app && /^[a-z0-9-]{1,60}$/.test(source.app) ? source.app : undefined;
    const plan = PLANS.find((p) => p.id === source.plan && p.priceMonthlyCents > 0)?.id;
    const interval = plan ? (source.interval === "year" ? "year" : "month") : undefined;
    await recordSignupSource(workspace.id, { app, plan, interval });
  } catch (e) {
    console.error("signup source not recorded", e);
  }
}
