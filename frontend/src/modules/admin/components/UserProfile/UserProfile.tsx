"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User } from "@/modules/auth/schemas";
import { cn } from "@/shared/lib/utils";
import { User as UserIcon, Mail, Eye, Edit2, LogOut } from "lucide-react";

interface UserProfileProps {
  user: User | null;
  isCollapsed: boolean;
}

export const UserProfile = ({ user, isCollapsed }: UserProfileProps) => {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Calcular posición del menú cuando se abre
  useEffect(() => {
    if (isMenuOpen && buttonRef.current) {
      // Usar un pequeño delay para asegurar que el menú se haya renderizado
      const timeoutId = setTimeout(() => {
        if (!buttonRef.current) return;
        
        const rect = buttonRef.current.getBoundingClientRect();
        // Altura aproximada del menú (3 botones + padding + separador)
        const menuHeight = menuRef.current?.offsetHeight || 140;
        
        if (isCollapsed) {
          // Cuando está colapsado, posicionar a la derecha del botón, alineado con la parte inferior
          setMenuPosition({
            top: Math.max(8, rect.bottom - menuHeight - 8), // Asegurar que no se salga por arriba
            left: rect.right + 8,
          });
        } else {
          // Cuando está expandido, posicionar arriba del botón
          setMenuPosition({
            top: rect.top - menuHeight - 8,
            left: rect.left,
          });
        }
      }, 10);

      return () => clearTimeout(timeoutId);
    }
  }, [isMenuOpen, isCollapsed]);

  // Cerrar el menú al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        containerRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      // Prevenir scroll del body cuando el menú está abierto
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);
  if (!user) {
    return (
      <div
        className={cn(
          "w-full transition-all duration-200",
          isCollapsed ? "px-2 py-2" : "px-4 py-3"
        )}
      >
        <div
          className={cn(
            "flex items-center gap-3 rounded-lg bg-sidebar-accent/10 p-3 animate-pulse",
            isCollapsed && "justify-center"
          )}
        >
          <div className="h-10 w-10 rounded-full bg-sidebar-accent/20 flex-shrink-0"></div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0 space-y-2">
              <div className="h-3 w-24 bg-sidebar-accent/20 rounded"></div>
              <div className="h-2 w-32 bg-sidebar-accent/20 rounded"></div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Obtener iniciales del nombre
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const initials = getInitials(user.name);
  return (
    <div ref={containerRef} className={cn("relative", isMenuOpen && "overflow-visible")}>
      <button
        ref={buttonRef}
        onClick={() => setIsMenuOpen((s) => !s)}
        className={cn(
          "w-full transition-all duration-200 group",
          isCollapsed ? "px-2 py-2" : "px-4 py-3"
        )}
        title={isCollapsed ? `${user.name} - ${user.email}` : undefined}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
      >
        <div
          className={cn(
            "flex items-center gap-3 rounded-lg bg-sidebar-accent/10 hover:bg-sidebar-accent/20 transition-colors p-3",
            isCollapsed && "justify-center"
          )}
        >
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="h-10 w-10 rounded-full bg-sidebar-primary text-sidebar-primary-foreground flex items-center justify-center font-semibold text-sm shadow-md">
              {initials}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-500 border-2 border-sidebar-accent/10"></div>
          </div>

          {/* Información del usuario */}
          {!isCollapsed && (
            <div className="flex-1 min-w-0 text-left">
              <div className="flex items-center gap-2 mb-1">
                <UserIcon className="h-3.5 w-3.5 text-sidebar-foreground/70 flex-shrink-0" />
                <p className="text-sm font-medium text-sidebar-foreground truncate">
                  {user.name}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3 w-3 text-sidebar-foreground/50 flex-shrink-0" />
                <p className="text-xs text-sidebar-foreground/60 truncate">
                  {user.email}
                </p>
              </div>
            </div>
          )}

          {/* Tooltip para modo colapsado */}
          {isCollapsed && (
            <div className="absolute left-full ml-3 px-3 py-2 bg-sidebar-primary text-sidebar-primary-foreground text-xs font-medium rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 whitespace-nowrap z-50 shadow-lg">
              <div className="font-semibold mb-1">{user.name}</div>
              <div className="text-xs opacity-90">{user.email}</div>
              <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 w-2 h-2 bg-sidebar-primary rotate-45"></div>
            </div>
          )}
        </div>
      </button>

      {/* Dropdown menu */}
      {isMenuOpen && (
        <>
          {/* Overlay para cerrar al hacer click fuera */}
          <div 
            className="fixed inset-0 z-[100]"
            onClick={() => setIsMenuOpen(false)}
            aria-hidden="true"
          />
          
          {/* Menú dropdown - Usa fixed cuando está colapsado para aparecer encima de todo */}
          <div
            ref={menuRef}
            role="menu"
            style={isCollapsed ? {
              position: 'fixed',
              top: `${menuPosition.top}px`,
              left: `${menuPosition.left}px`,
            } : undefined}
            className={cn(
              "w-56 bg-sidebar-primary text-sidebar-primary-foreground rounded-xl shadow-2xl z-[101] overflow-hidden border border-sidebar-border/50",
              "animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-2 duration-200",
              !isCollapsed && "absolute left-0 bottom-full mb-2"
            )}
          >
            {/* Flecha indicadora */}
            <div className={cn(
              "absolute w-4 h-4 bg-sidebar-primary border-r border-b border-sidebar-border/50 rotate-45",
              isCollapsed ? "-left-2 top-[calc(100%-0.5rem)]" : "-bottom-2 left-6"
            )} />
            
            {/* Opciones del menú */}
            <div className="py-1.5">
              <button
                role="menuitem"
                onClick={() => {
                  router.push("/admin/perfil");
                  setIsMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-sidebar-primary-foreground/90 hover:bg-sidebar-accent/30 hover:text-sidebar-primary-foreground transition-all duration-150 group"
              >
                <Eye className="h-4 w-4 text-sidebar-primary-foreground/70 group-hover:text-sidebar-primary-foreground transition-colors flex-shrink-0" />
                <span>Ver perfil</span>
              </button>

              <button
                role="menuitem"
                onClick={() => {
                  router.push("/admin/perfil/editar");
                  setIsMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-sidebar-primary-foreground/90 hover:bg-sidebar-accent/30 hover:text-sidebar-primary-foreground transition-all duration-150 group"
              >
                <Edit2 className="h-4 w-4 text-sidebar-primary-foreground/70 group-hover:text-sidebar-primary-foreground transition-colors flex-shrink-0" />
                <span>Editar perfil</span>
              </button>

              {/* Separador elegante */}
              <div className="my-1.5 mx-2 h-px bg-sidebar-border/30" />

              <button
                role="menuitem"
                onClick={async () => {
                  setIsMenuOpen(false);
                  const { logoutUser } = await import(
                    "@/modules/auth/actions/logout-user-action"
                  );
                  await logoutUser();
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all duration-150 group"
              >
                <LogOut className="h-4 w-4 text-red-400 group-hover:text-red-300 transition-colors flex-shrink-0" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
