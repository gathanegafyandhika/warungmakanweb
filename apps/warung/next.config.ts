import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  reactStrictMode: true,
  basePath: "/warung",
  experimental: {
    // Keep a little room for multipart metadata. The actual file limit is
    // enforced again in the signed-upload Server Action.
    serverActions: {
      bodySizeLimit: "2.1mb",
    },
  },
}

export default nextConfig
