'use client';

import { useState, useEffect } from 'react';

const SIDEBAR_STORAGE_KEY = 'admin-sidebar-collapsed';

export const useSidebar = () => {
	// Inicializar desde localStorage para evitar parpadeos (mount -> lectura -> cambio)
	const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
		return false; // Valor por defecto, se actualizará en useEffect
	});

	const [isMounted, setIsMounted] = useState<boolean>(false);
	// Flag to temporarily disable CSS transitions during the initial sync from localStorage.
	const [skipTransition, setSkipTransition] = useState<boolean>(true);

	// Marcar como montado y sincronizar estado con localStorage de forma segura
	useEffect(() => {
		setIsMounted(true);

		// Leer la preferencia guardada y aplicarla en cliente sin causar una hidratación mismatch
		try {
			const stored = localStorage.getItem(SIDEBAR_STORAGE_KEY);
			if (stored) {
				const parsed = JSON.parse(stored) as boolean;
				// Solo actualizar si es distinto para evitar renders innecesarios
				setIsCollapsed((prev) => (prev === parsed ? prev : parsed));
			}
		} catch {
			// Ignorar errores de parseo
		}

		// Después de aplicar el valor inicial, permitir transiciones (pequeño delay para el paint)
		const t = setTimeout(() => setSkipTransition(false), 50);
		return () => clearTimeout(t);
	}, []);

	// Guardar en localStorage cuando cambie el estado (solo después del mount)
	useEffect(() => {
		if (isMounted && typeof globalThis.window !== 'undefined') {
			localStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify(isCollapsed));
		}
	}, [isCollapsed, isMounted]);

	const toggleSidebar = () => {
		setIsCollapsed((prev) => !prev);
	};

	return {
		isCollapsed,
		toggleSidebar,
		skipTransition,
	};
};
