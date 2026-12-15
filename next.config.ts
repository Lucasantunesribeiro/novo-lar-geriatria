import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.googletagmanager.com https://*.googletagmanager.com https://www.googleadservices.com https://*.googleadservices.com https://googleads.g.doubleclick.net https://*.doubleclick.net https://www.google.com https://*.google.com https://www.google.com.br https://*.google.com.br https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
  "img-src 'self' data: https: blob: https://www.google.com https://*.google.com https://www.google.com.br https://*.google.com.br https://www.googleadservices.com https://*.googleadservices.com https://googleads.g.doubleclick.net https://*.doubleclick.net",
  "font-src 'self' data: https://cdn.jsdelivr.net",
  "connect-src 'self' https://*.sanity.io https://*.sanity.com https://www.google-analytics.com https://*.google-analytics.com https://www.google.com https://*.google.com https://www.google.com.br https://*.google.com.br https://www.googleadservices.com https://*.googleadservices.com https://googleads.g.doubleclick.net https://*.doubleclick.net",
  "frame-src 'self' https://www.youtube.com https://www.google.com https://*.google.com https://www.google.com.br https://*.google.com.br https://maps.google.com",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: CONTENT_SECURITY_POLICY,
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const nextConfig: NextConfig = {
  // Sem o cabecalho "X-Powered-By: Next.js": nao serve ao visitante e
  // conta a quem varre o site qual tecnologia esta por tras.
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        // Fotos de perfil de quem avaliou no Google. Vem com a avaliacao, no
        // campo profile_photo_url, e sempre em algum lh*.googleusercontent.com.
        protocol: "https",
        hostname: "**.googleusercontent.com",
      },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // O Next gera Cache-Control: must-revalidate para metadados.
        // Este cabecalho permite reutilizar o sitemap na CDN da Netlify.
        // 1 dia, igual a CACHE_RESERVA_SEGUNDOS; o webhook atualiza antes.
        source: "/sitemap.xml",
        headers: [
          {
            key: "Netlify-CDN-Cache-Control",
            value: "public, s-maxage=86400, stale-while-revalidate=60",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        // /sobre/a-novo-lar foi mesclada em /sobre a pedido do cliente ("no
        // rodape, o Sobre a Novo Lar tem que ser a mesma coisa que Sobre
        // Nos"). O endereco antigo continua respondendo e manda para o novo:
        // permanente (301) para o Google transferir o que ja tinha indexado,
        // em vez de a pagina virar erro 404.
        source: "/sobre/a-novo-lar",
        destination: "/sobre",
        // statusCode 301 em vez de permanent: true (que gera 308). A auditoria
        // pede 301 explícito; o Google trata os dois igual, mas fica uniforme
        // com o public/_redirects.
        statusCode: 301,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/unidade-novo-lar-geriatria",
        destination: "/unidades/passo-dareia",
      },
      {
        source: "/unidade-barao-sto-angelo",
        destination: "/unidades/moinhos-barao-de-santo-angelo",
      },
      {
        source: "/unidade-luciana-de-abreu",
        destination: "/unidades/moinhos-luciana-de-abreu",
      },
    ];
  },
};

export default withBundleAnalyzer(nextConfig);
