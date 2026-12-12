import type { NextConfig } from "next";

import { securityHeaders } from "./lib/security/headers";

// Imagens do blog ficam no Storage público do Supabase; o Next só otimiza
// imagens de hosts listados aqui.
const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  // Não anuncia a tecnologia do servidor (cabeçalho X-Powered-By).
  poweredByHeader: false,
  // As fontes do PDF são lidas do disco pela rota: precisam ir junto na função.
  outputFileTracingIncludes: {
    "/api/mapas/**": ["./app/fonts/pdf/**/*"],
  },
  // A página de detalhes do mapa saiu (decisão do dono): os endereços antigos,
  // em buscadores e textos do blog, levam à seção de compra da home.
  async redirects() {
    return [{ source: "/mapa/:slug", destination: "/#mapas", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders({
          supabaseHost,
          isDev: process.env.NODE_ENV === "development",
        }),
      },
    ];
  },
  images: {
    remotePatterns: supabaseHost
      ? [
          {
            protocol: "https",
            hostname: supabaseHost,
            pathname: "/storage/v1/object/public/blog/**",
          },
        ]
      : [],
  },
};

export default nextConfig;
