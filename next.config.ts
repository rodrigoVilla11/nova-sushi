import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Fotos de la carta de Gourmetify (src/lib/menu.ts)
      { protocol: "https", hostname: "gourmetify.pro", pathname: "/api/img/**" },
      { protocol: "https", hostname: "app.gourmetify.pro", pathname: "/api/img/**" },
    ]
  }
};

export default nextConfig;