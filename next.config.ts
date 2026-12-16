import os from "os";
import type { NextConfig } from "next";

/** LAN IPv4s so phone testing can load /_next CSS/JS in `next dev`. */
function lanHosts() {
  const hosts = new Set(["127.0.0.1", "localhost"]);
  for (const nets of Object.values(os.networkInterfaces())) {
    for (const net of nets ?? []) {
      if (net.family === "IPv4" && !net.internal) {
        hosts.add(net.address);
      }
    }
  }
  return [...hosts];
}

/** Host[:port] entries for Server Action CSRF checks (browser Origin host). */
function lanServerActionOrigins() {
  const origins = new Set<string>();
  for (const host of lanHosts()) {
    origins.add(host);
    origins.add(`${host}:3000`);
  }
  return [...origins];
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(), geolocation=()",
  },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Hide the bottom-left "N" indicator even while using `next dev`.
  // Production (Vercel / `next start`) never shows it.
  devIndicators: false,
  // Phone on LAN was getting HTML without /_next CSS (blocked cross-origin).
  allowedDevOrigins: lanHosts(),
  // Login/forms from http://LAN_IP:3000 were rejected (Origin vs Host CSRF check).
  experimental: {
    serverActions: {
      allowedOrigins: lanServerActionOrigins(),
    },
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "*.blob.vercel-storage.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/uploads/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Content-Disposition", value: "inline" },
          { key: "Cache-Control", value: "private, max-age=3600" },
        ],
      },
    ];
  },
};

export default nextConfig;
