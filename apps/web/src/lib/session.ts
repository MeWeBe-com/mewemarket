import "server-only";
import { getMembership, getWorkspaceBySlug } from "@mewe/core";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

export async function requireUser() {
  const session = await getSession();
  if (!session) {
    // Back to the page they asked for after signing in (set by middleware for workspace URLs; same-site paths only).
    const path = (await headers()).get("x-mewe-path");
    redirect(path && path.startsWith("/") && !path.startsWith("//") ? `/sign-in?next=${encodeURIComponent(path)}` : "/sign-in");
  }
  return session;
}

/** Resolves the workspace from the URL slug and checks the user is a member. Unknown companies are a 404 for everyone. */
export const requireWorkspace = cache(async (slug: string) => {
  const workspace = await getWorkspaceBySlug(slug);
  if (!workspace) notFound();
  const session = await requireUser();
  const membership = await getMembership(workspace.id, session.user.id);
  if (!membership) notFound();
  return { session, workspace, role: membership.role };
});
