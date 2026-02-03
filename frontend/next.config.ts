import type { NextConfig } from "next";

const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '20mb', // Aumentamos el límite a 20MB (o lo que necesites)
    },
  },
  // ... si tenías otras configuraciones (como images.remotePatterns), déjalas aquí
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**', // Permitir imágenes externas (Cloudinary, Unsplash, etc)
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cross-Origin-Opener-Policy',
            // 'same-origin-allow-popups' permite que el SDK de Google funcione
            value: 'same-origin-allow-popups', 
          },
        ],
      },
    ];
  },
};

export default nextConfig;
