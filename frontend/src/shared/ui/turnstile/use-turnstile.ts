'use client';

import { useCallback, useState } from 'react';

export function useTurnstile() {
	const [token, setToken] = useState<string | null>(null);
	const [error, setError] = useState(false);

	const onSuccess = useCallback((t: string) => {
		setToken(t);
		setError(false);
	}, []);

	const onError = useCallback(() => {
		setToken(null);
		setError(true);
	}, []);

	const onExpire = useCallback(() => {
		setToken(null);
	}, []);

	const reset = useCallback(() => {
		setToken(null);
		setError(false);
	}, []);

	return { token, error, onSuccess, onError, onExpire, reset };
}
