"use client";

import { useState, useEffect, useRef } from "react";
import { getCurrentUserAction } from "../actions/user.actions";
import { User } from "@/modules/auth/schemas";

const USER_STORAGE_KEY = "admin_user_cache";
const USER_CACHE_TIMEOUT = 5 * 60 * 1000; // 5 minutos

const getCachedUser = (): User | null => {
  if (typeof window === "undefined") return null;
  
  try {
    const cached = sessionStorage.getItem(USER_STORAGE_KEY);
    if (!cached) return null;
    
    const { user, timestamp } = JSON.parse(cached);
    const now = Date.now();
    
    // Si el caché es muy viejo, ignorarlo
    if (now - timestamp > USER_CACHE_TIMEOUT) {
      sessionStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }
    
    return user;
  } catch {
    return null;
  }
};

const setCachedUser = (user: User | null) => {
  if (typeof window === "undefined") return;
  
  try {
    if (user) {
      sessionStorage.setItem(
        USER_STORAGE_KEY,
        JSON.stringify({ user, timestamp: Date.now() })
      );
    } else {
      sessionStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch {
    // Ignorar errores de sessionStorage
  }
};

export const useCurrentUser = () => {
  // Inicializar siempre con null para evitar problemas de hidratación
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchingRef = useRef(false);
  const mountedRef = useRef(false);

  useEffect(() => {
    // Marcar como montado solo en el cliente
    mountedRef.current = true;
    
    // Cargar usuario del caché solo después de montar (en el cliente)
    const cachedUser = getCachedUser();
    if (cachedUser) {
      setUser(cachedUser);
      setLoading(false);
    }

    const fetchUser = async () => {
      // Evitar múltiples llamadas simultáneas
      if (fetchingRef.current) return;
      
      try {
        fetchingRef.current = true;
        setLoading(true);
        const result = await getCurrentUserAction();
        
        if (result.success && result.user) {
          setUser(result.user);
          setCachedUser(result.user);
          setError(null);
        } else {
          // Solo limpiar si no hay usuario en caché
          const cachedUser = getCachedUser();
          if (!cachedUser) {
            setUser(null);
            setCachedUser(null);
          }
          setError(result.error || "Error al cargar usuario");
        }
      } catch (err) {
        // Solo limpiar si no hay usuario en caché
        const cachedUser = getCachedUser();
        if (!cachedUser) {
          setUser(null);
          setCachedUser(null);
        }
        setError("Error al cargar usuario");
      } finally {
        setLoading(false);
        fetchingRef.current = false;
      }
    };

    // Si ya hay usuario en caché, actualizar en background
    if (cachedUser) {
      fetchUser(); // Actualizar en background
    } else {
      fetchUser();
    }
  }, []);

  const refetch = async () => {
    try {
      setLoading(true);
      const result = await getCurrentUserAction();
      
      if (result.success && result.user) {
        setUser(result.user);
        setCachedUser(result.user);
        setError(null);
      } else {
        setUser(null);
        setCachedUser(null);
        setError(result.error || "Error al cargar usuario");
      }
    } catch (err) {
      setUser(null);
      setCachedUser(null);
      setError("Error al cargar usuario");
    } finally {
      setLoading(false);
    }
  };

  return { user, loading, error, refetch };
};

