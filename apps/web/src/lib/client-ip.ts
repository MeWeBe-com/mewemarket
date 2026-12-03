/**
 * The visitor's IP for rate limits and mail caps.
 *
 * On cp2, nginx rewrites $remote_addr from CF-Connecting-IP only for requests that come from
 * Cloudflare's own addresses (set_real_ip_from in /etc/nginx/conf.d/cloudflare-realip.inc), then
 * sets X-Real-IP to it, replacing anything the visitor sent. So X-Real-IP is the one header a
 * visitor cannot write. The left-most X-Forwarded-For entry and a raw CF-Connecting-IP header are
 * both visitor-controlled (a request sent straight to the origin can carry any value), so they
 * are never trusted. Fallback: the right-most X-Forwarded-For entry, which nginx appends itself.
 */
export function clientIp(headers: Headers): string | null {
  const real = headers.get("x-real-ip")?.trim();
  const ip = real || headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  return ip ? limitKey(ip) : null;
}

/**
 * IPv6 users usually get a whole /64 (2^64 addresses), so counting per address would let one person rotate
 * past every limit (MM-P1-05). IPv6 is counted per /64 network; IPv4 per address.
 */
export function limitKey(ip: string): string {
  if (!ip.includes(":")) return ip;
  const v4mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (v4mapped) return v4mapped[1]!;
  // Expand "::" so the first four groups are the /64 prefix.
  const [head, tail = ""] = ip.toLowerCase().split("::");
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const groups = ip.includes("::") ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t] : h;
  return `${groups.slice(0, 4).map((g) => g || "0").join(":")}::/64`;
}
