'use client';

import { useEffect, useRef } from 'react';

interface TurnstileWidgetProps {
	onSuccess: (token: string) => void;
	onError?: () => void;
	onExpire?: () => void;
	className?: string;
}

declare global {
	interface Window {
		turnstile: {
			render: (container: string | HTMLElement, options: object) => string;
			reset: (widgetId: string) => void;
			remove: (widgetId: string) => void;
		};
		onTurnstileLoad?: () => void;
	}
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';

export function TurnstileWidget({ onSuccess, onError, onExpire, className }: TurnstileWidgetProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const widgetIdRef = useRef<string | null>(null);

	useEffect(() => {
		if (!containerRef.current) return;

		const renderWidget = () => {
			if (!containerRef.current || !window.turnstile) return;

			// Evitar doble renderizado
			if (widgetIdRef.current) {
				window.turnstile.remove(widgetIdRef.current);
			}

			widgetIdRef.current = window.turnstile.render(containerRef.current, {
				sitekey: SITE_KEY,
				callback: onSuccess,
				'error-callback': onError,
				'expired-callback': onExpire,
				theme: 'light',
				language: 'es',
			});
		};

		// Si ya cargó el script, renderizar directo
		if (window.turnstile) {
			renderWidget();
			return;
		}

		// Si no, cargar script e inicializar
		window.onTurnstileLoad = renderWidget;

		const existing = document.getElementById('cf-turnstile-script');
		if (!existing) {
			const script = document.createElement('script');
			script.id = 'cf-turnstile-script';
			script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileLoad&render=explicit';
			script.async = true;
			script.defer = true;
			document.head.appendChild(script);
		}

		return () => {
			if (widgetIdRef.current && window.turnstile) {
				window.turnstile.remove(widgetIdRef.current);
				widgetIdRef.current = null;
			}
		};
	}, [onSuccess, onError, onExpire]);

	return <div ref={containerRef} className={className} />;
}

/* Hook auxiliar para manejar el token en formularios */
export { useTurnstile } from './use-turnstile';
