"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  FolderTree,
  Package,
  ChevronLeft,
  ChevronRight,
  Settings,
  Boxes,
  Scaling,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { UserProfile } from "../UserProfile";
import { useCurrentUser } from "../../hooks/useCurrentUser";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Productos",
    href: "/admin/productos",
    icon: Boxes, 
  },
  {
    label: "Categorías",
    href: "/admin/categorias",
    icon: FolderTree,
  },
  {
    label: "Tamaños",
    href: "/admin/tamanos",
    icon: Scaling, 
  },
  {
    label: "Personalizados",
    href: "/admin/personalizados",
    icon: Package,
  }
];

interface AdminSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  skipTransition?: boolean;
}

export const AdminSidebar = ({ isCollapsed, onToggle, skipTransition }: AdminSidebarProps) => {
  const pathname = usePathname();
  const { user } = useCurrentUser();

  return (
    <aside
      className={cn(
        "bg-sidebar border-r border-sidebar-border h-screen fixed top-0 left-0 flex flex-col shadow-lg overflow-x-hidden flex-shrink-0 z-50",
        // Only apply transition when allowed
        !skipTransition && "transition-all duration-300 ease-in-out",
        isCollapsed ? "w-20" : "w-56"
      )}
    >
      {/* Header con Logo y Toggle */}
      <div
        className={cn(
          "p-6 border-b border-sidebar-border",
          isCollapsed && "px-3 py-4"
        )}
      >
        <div
          className={cn(
            "flex items-center",
            isCollapsed ? "justify-center" : "justify-between gap-3"
          )}
        >
          {!isCollapsed && (
            <div className="flex items-center gap-4 flex-1 group/logo">
              <Image
                src="/logo-inkari.png"
                alt="Logo Inkari"
                width={48}
                height={48}
                priority
              />
              <h1 className="text-lg font-bold text-sidebar-foreground tracking-tight leading-none">
                Inkari
              </h1>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className={cn(
              "h-8 w-8 hover:bg-sidebar-primary/10 hover:text-sidebar-primary transition-colors",
              isCollapsed && "mx-auto"
            )}
            aria-label={isCollapsed ? "Expandir sidebar" : "Colapsar sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <div className={cn("flex-1 p-4 overflow-y-auto overflow-x-hidden", isCollapsed && "px-2")}>
        <nav className="space-y-1 w-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={isCollapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg text-sm font-medium transition-all duration-200 group relative w-full min-w-0",
                  isCollapsed ? "px-3 py-3 justify-center" : "px-4 py-3",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md shadow-sidebar-primary/20"
                    : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/10 hover:shadow-sm"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 flex-shrink-0 transition-transform duration-200",
                    isActive && "scale-110"
                  )}
                />
                <span
                  className={cn(
                    "transition-all duration-200 whitespace-nowrap",
                    isCollapsed
                      ? "opacity-0 w-0 overflow-hidden absolute"
                      : "opacity-100"
                  )}
                >
                  {item.label}
                </span>
                {isCollapsed && (
                  <div className="absolute left-full ml-3 px-3 py-2 bg-sidebar-primary text-sidebar-primary-foreground text-xs font-medium rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 whitespace-nowrap z-50 shadow-lg">
                    {item.label}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 w-2 h-2 bg-sidebar-primary rotate-45"></div>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer con Perfil de Usuario */}
      <div className="p-4 border-t border-sidebar-border overflow-visible">
        <UserProfile user={user} isCollapsed={isCollapsed} />
      </div>
    </aside>
  );
};
