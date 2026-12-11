import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Scenario JSON is read from content/ at build time.
  outputFileTracingIncludes: { "/**": ["./content/**/*.json"] },
  async headers() {
    return [
      {
        // Everything except the embeddable widget refuses to be framed.
        source: "/((?!embed).*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
