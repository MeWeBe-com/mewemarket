import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { allowAuthRequest, clientIp, guardedAuthPath } from "@/lib/mail-guard";

const handler = toNextJsHandler(auth);

export const GET = handler.GET;

// Daily per-IP cap on the endpoints that send an e-mail to a typed address (see lib/mail-guard.ts).
export async function POST(req: Request) {
  if (guardedAuthPath(new URL(req.url).pathname) && !(await allowAuthRequest(clientIp(req.headers)))) {
    return Response.json({ code: "RATE_LIMITED", message: "Too many attempts today. Please try again tomorrow." }, { status: 429 });
  }
  return handler.POST(req);
}
