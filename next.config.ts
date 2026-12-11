import type { NextConfig } from "next";

// Encabezados de seguridad básicos. Sin CSP: el mapa de Google y las fotos
// de Gourmetify necesitarían una lista que hoy no vale la pena mantener.
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  images: {
    remotePatterns: [
      // Fotos de la carta de Gourmetify (src/lib/menu.ts)
      { protocol: "https", hostname: "gourmetify.pro", pathname: "/api/img/**" },
      { protocol: "https", hostname: "app.gourmetify.pro", pathname: "/api/img/**" },
    ]
  }
};

export default nextConfig;