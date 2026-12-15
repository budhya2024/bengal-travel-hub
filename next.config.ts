import type { NextConfig } from "next";

type RemotePattern = NonNullable<NonNullable<NextConfig["images"]>["remotePatterns"]>[number];

/**
 * Allow next/image to optimise uploaded images from the configured storage
 * provider(s). Hosts come from the same env vars the upload API uses, so
 * switching IMAGE_PROVIDER needs no code change (rebuild after changing them).
 */
function uploadImagePatterns(): RemotePattern[] {
  const patterns: RemotePattern[] = [];
  for (const value of [process.env.IMAGEKIT_URL_ENDPOINT, process.env.R2_PUBLIC_URL]) {
    if (!value) continue;
    try {
      const url = new URL(value);
      const path = url.pathname.replace(/\/$/, "");
      patterns.push({
        protocol: url.protocol.replace(":", "") as "http" | "https",
        hostname: url.hostname,
        port: url.port,
        pathname: `${path}/**`,
      });
    } catch {
      console.warn(`[next.config] Ignoring invalid image URL: ${value}`);
    }
  }
  return patterns;
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  // Lets the e2e test build use its own folder (never overwrites .next).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    remotePatterns: uploadImagePatterns(),
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Never let a proxy/CDN cache the admin panel.
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
