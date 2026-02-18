import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	experimental: {
		serverActions: {
			bodySizeLimit: '20mb',
		},
	},
	images: {
		remotePatterns: [
			{
				protocol: 'https',
				hostname: '**',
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
						value: 'same-origin-allow-popups',
					},
					{
						key: 'Content-Security-Policy',
						value: [
							"default-src 'self'",
							"script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com https://*.stripe.com",
							"frame-src 'self' https://challenges.cloudflare.com https://*.stripe.com",
							"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://*.stripe.com",
							"font-src 'self' https://fonts.gstatic.com",
							"img-src 'self' data: blob: https:",
							"connect-src 'self' https://api.inkari.shop https://challenges.cloudflare.com https://*.stripe.com",
							'worker-src blob:',
						].join('; '),
					},
				],
			},
		];
	},
};

export default nextConfig;
