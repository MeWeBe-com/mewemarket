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
  if (real) return real;
  const last = headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  return last || null;
}
