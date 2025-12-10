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
};

export default nextConfig;