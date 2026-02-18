'use client';

import { useEffect, useState } from 'react';

export type CookieConsentStatus = 'accepted' | 'declined' | null;

const COOKIE_CONSENT_KEY = 'inkari_cookie_consent';

export function useCookieConsent() {
	const [status, setStatus] = useState<CookieConsentStatus>(null);
	const [isLoaded, setIsLoaded] = useState(false);

	useEffect(() => {
		const stored = localStorage.getItem(COOKIE_CONSENT_KEY);
		setStatus(stored as CookieConsentStatus);
		setIsLoaded(true);
	}, []);

	const accept = () => {
		localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
		setStatus('accepted');
	};

	const decline = () => {
		localStorage.setItem(COOKIE_CONSENT_KEY, 'declined');
		setStatus('declined');
	};

	const reset = () => {
		localStorage.removeItem(COOKIE_CONSENT_KEY);
		setStatus(null);
	};

	// El banner solo se muestra si ya cargó y el usuario no ha respondido aún
	const showBanner = isLoaded && status === null;

	return { status, showBanner, accept, decline, reset };
}
