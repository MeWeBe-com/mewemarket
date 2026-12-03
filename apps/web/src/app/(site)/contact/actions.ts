"use server";
import { saveContactMessage } from "@mewe/core";
import Redis from "ioredis";
import { headers } from "next/headers";
import { z } from "zod";
import { sendMail } from "@/lib/email";
import { clientIp } from "@/lib/client-ip";

const Input = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email"),
  topic: z.enum(["sales", "support", "partnership", "other"]),
  message: z.string().trim().min(10, "Please write a little more").max(5000),
  website: z.string().max(0).optional(), // honeypot: bots fill hidden fields
});

const redis = process.env.REDIS_URL ? new Redis(process.env.REDIS_URL) : null;

// Links to other sites. Links to mewemarket.com (e.g. a workspace URL in a support question) don't count.
const LINK = /(https?:\/\/|www\.)[^\s<>"]+|\b[a-z0-9-]+\.(com|net|org|io|co|info|biz|xyz|top|site|online|store|shop|ru|in)(\/[^\s<>"]*)?\b/gi;
function outsideLinks(text: string) {
  return (text.match(LINK) ?? []).filter((l) => !/mewemarket\.com/i.test(l)).length;
}
// Clear link spam (vendor pitches) is stored as status 'spam' for review, with no alert e-mail and the same
// success reply, so the sender can't tell. Rule: a link in the name, 2+ links, or 1 link outside a support question.
function isLinkSpam(d: { name: string; topic: string; message: string }) {
  const links = outsideLinks(d.message);
  return outsideLinks(d.name) > 0 || links >= 2 || (links === 1 && d.topic !== "support");
}

export type ContactState = { ok: boolean; error: string | null } | null;

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  const parsed = Input.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form" };
  if (parsed.data.website) return { ok: true, error: null };

  const ip = clientIp(await headers());
  if (redis && ip) {
    const key = `contact:${ip}`;
    const count = await redis.incr(key);
    if (count === 1) await redis.expire(key, 3600);
    if (count > 5) return { ok: false, error: "Too many messages. Please try again in an hour." };
  }

  const { website: _, ...data } = parsed.data;
  const spam = isLinkSpam(data);
  await saveContactMessage({ ...data, ip, status: spam ? "spam" : "new" });
  if (spam) return { ok: true, error: null };
  if (process.env.CONTACT_INBOX) {
    await sendMail({
      to: process.env.CONTACT_INBOX,
      // To our own inbox; plain text, escaped by sendMail's renderer.
      subject: `[Contact · ${data.topic}] ${data.name}`,
      heading: `New ${data.topic} message`,
      body: `${data.name} <${data.email}>\n\n${data.message}`,
    }).catch((e) => console.error("[contact] notify failed", e));
  }
  return { ok: true, error: null };
}

