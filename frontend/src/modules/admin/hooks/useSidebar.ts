"use client";

import { useState, useEffect, useRef } from "react";

const SIDEBAR_STORAGE_KEY = "admin-sidebar-collapsed";

// Variable global para mantener el estado entre navegaciones
let globalSidebarState: boolean | null = null;
let isInitialized = false;

// Función para obtener el estado inicial de forma segura
const getInitialState = (): boolean => {
  // Solo en el cliente y si ya está inicializado, usar el valor global
  if (typeof window !== "undefined" && globalSidebarState !== null) {
    return globalSidebarState;
  }
  // Siempre false por defecto (servidor o primera carga)
  return false;
};

export const useSidebar = () => {
  // Inicializar con el valor global si está disponible, sino false
  const [isCollapsed, setIsCollapsed] = useState<boolean>(getInitialState);
  const isMountedRef = useRef(false);

  // Inicializar la variable global y sincronizar solo una vez después del mount
  useEffect(() => {
    if (!isMountedRef.current && typeof window !== "undefined") {
      isMountedRef.current = true;
      
      // Inicializar la variable global solo la primera vez
      if (!isInitialized) {
        isInitialized = true;
        const stored = localStorage.getItem(SIDEBAR_STORAGE_KEY);
        if (stored) {
          try {
            globalSidebarState = JSON.parse(stored);
          } catch {
            globalSidebarState = false;
          }
        } else {
          globalSidebarState = false;
        }
      }
      
      // Solo sincronizar si el valor global es diferente al estado actual
      // Esto solo pasa en la primera carga cuando el estado inicial era false
      if (globalSidebarState !== null && globalSidebarState !== isCollapsed) {
        setIsCollapsed(globalSidebarState);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Guardar en localStorage cuando cambie el estado (solo después del mount)
  useEffect(() => {
    if (isMountedRef.current) {
      globalSidebarState = isCollapsed;
      localStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify(isCollapsed));
    }
  }, [isCollapsed]);

  const toggleSidebar = () => {
    setIsCollapsed((prev) => {
      const newValue = !prev;
      globalSidebarState = newValue;
      return newValue;
    });
  };

  return {
    isCollapsed,
    toggleSidebar,
  };
};

