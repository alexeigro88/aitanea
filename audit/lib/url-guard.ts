// SSRF protection: only public http(s) hosts.
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export class UnsafeUrlError extends Error {}

const BLOCKED_HOST_SUFFIXES = [".local", ".internal", ".localhost", ".home.arpa", ".lan", ".corp", ".intranet"];

function ipv4ToInt(ip: string): number {
  return ip.split(".").reduce((acc, o) => (acc << 8) + Number(o), 0) >>> 0;
}

const V4_BLOCKS: [string, number][] = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];

export function isPrivateIp(ip: string): boolean {
  const v = isIP(ip);
  if (v === 4) {
    const n = ipv4ToInt(ip);
    return V4_BLOCKS.some(([base, bits]) => {
      const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
      return (n & mask) === (ipv4ToInt(base) & mask);
    });
  }
  if (v === 6) {
    const s = ip.toLowerCase();
    if (s === "::" || s === "::1") return true;
    const mapped = s.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateIp(mapped[1]);
    return /^(fc|fd|fe8|fe9|fea|feb|ff)/.test(s) || s.startsWith("64:ff9b:") || s.startsWith("2001:db8");
  }
  return true;
}

/** Syntactic checks only (no DNS). Returns the normalised URL. */
export function checkUrlSyntax(raw: string): URL {
  let u: URL;
  try {
    u = new URL(raw.trim().match(/^[a-z][a-z0-9+.-]*:/i) ? raw.trim() : `https://${raw.trim()}`);
  } catch {
    throw new UnsafeUrlError("This does not look like a web address.");
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new UnsafeUrlError("Only http and https links are supported.");
  if (u.username || u.password) throw new UnsafeUrlError("Links with credentials are not supported.");
  if (u.port && !["80", "443", ""].includes(u.port)) throw new UnsafeUrlError("Only standard ports are supported.");
  const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (isIP(host)) throw new UnsafeUrlError("IP addresses are not supported. Use the product's domain.");
  if (host === "localhost" || !host.includes(".") || BLOCKED_HOST_SUFFIXES.some((s) => host.endsWith(s))) {
    throw new UnsafeUrlError("Local and internal addresses are not supported.");
  }
  u.hash = "";
  return u;
}

const dnsCache = new Map<string, Promise<boolean>>();

/** Resolves the host and rejects private addresses. Cached per host. */
export async function isPublicHost(host: string): Promise<boolean> {
  host = host.toLowerCase();
  if (isIP(host)) return !isPrivateIp(host);
  let p = dnsCache.get(host);
  if (!p) {
    p = lookup(host, { all: true, verbatim: true })
      .then((addrs) => addrs.length > 0 && addrs.every((a) => !isPrivateIp(a.address)))
      .catch((e: NodeJS.ErrnoException) => {
        // In sandboxes where an egress proxy resolves names, local DNS fails.
        // ALLOW_UNRESOLVED_DNS=1 is for local development only; the proxy then enforces policy.
        if (process.env.ALLOW_UNRESOLVED_DNS === "1" && (e.code === "ENOTFOUND" || e.code === "EAI_AGAIN")) return true;
        return false;
      });
    dnsCache.set(host, p);
  }
  return p;
}

export async function assertSafeUrl(raw: string): Promise<URL> {
  const u = checkUrlSyntax(raw);
  if (!(await isPublicHost(u.hostname))) throw new UnsafeUrlError("This address resolves to a private network.");
  return u;
}
