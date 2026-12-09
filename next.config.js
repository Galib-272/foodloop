/** @type {import('next').NextConfig} */

const isDev = process.env.NODE_ENV !== 'production';

// Everything the browser loads comes from FoodLoop itself: fonts are self-hosted by next/font, the OCR engine by
// scripts/copy-ocr-assets.mjs, and outside APIs (Open-Meteo, Ollama, n8n) are only called from the server.
// 'unsafe-inline' scripts are needed by Next.js 13 without nonces; 'wasm-unsafe-eval' lets OCR run WebAssembly;
// blob: workers are how tesseract.js starts its worker. Dev mode also needs 'unsafe-eval' for hot reload.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? ' ws:' : ''}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; '); // no upgrade-insecure-requests: it would break `npm start` on http://localhost; HSTS covers HTTPS

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // FoodLoop never uses the camera API (photos come through the file picker), microphone or location.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
];

const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  poweredByHeader: false,
  experimental: {
    // Native database driver used on Vercel: keep it as a normal Node require so it is traced into the server bundle.
    serverComponentsExternalPackages: ['libsql'],
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // OCR engine files never change for a given build: let browsers cache them for a day.
      { source: '/ocr/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }] },
    ];
  },
  webpack: (config, { isServer }) => {
    // OCR (tesseract.js) only ever runs in the donor's browser; keep its Node build out of the server bundle.
    if (isServer) config.resolve.alias = { ...config.resolve.alias, 'tesseract.js': false };
    return config;
  },
};

module.exports = nextConfig;
