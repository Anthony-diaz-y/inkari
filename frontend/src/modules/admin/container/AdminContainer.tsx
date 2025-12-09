"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import { AdminSidebar } from "../components/AdminSidebar";
import { useSidebar } from "../hooks/useSidebar";
import { ProductosContainer } from "./ProductosContainer";
import { CategoriasContainer } from "./CategoriasContainer";
// import { ProductosPersonalizadosContainer } from "./ProductosPersonalizadosContainer";
import { DashboardContainer } from "./DashboardContainer";

export const AdminContainer = () => {
  const { isCollapsed, toggleSidebar } = useSidebar();
  const pathname = usePathname();

  // Determinar qué componente renderizar basado en la ruta
  const renderContent = () => {
    switch (pathname) {
      case "/admin/productos":
        return <ProductosContainer />;
      case "/admin/categorias":
        return <CategoriasContainer />;
      case "/admin/personalizados":
        // return <ProductosPersonalizadosContainer />;
        return <h1>Productos Personalizados - Proximamente</h1>;
      case "/admin/dashboard":
        return <DashboardContainer />;
      default:
        return <ProductosContainer />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex overflow-hidden">
      {/* Sidebar */}
      <AdminSidebar isCollapsed={isCollapsed} onToggle={toggleSidebar} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="border-b border-border bg-card shadow-sm">
          <div className="px-6 py-6">
            <div className="flex items-center gap-4">
              <a href="/" className="flex items-center gap-3">
                <Image
                  src={"/logo-inkari.png"}
                  alt="Logo"
                  width={70}
                  height={70}
                />
              </a>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  Panel Administrativo
                </h1>
                <p className="text-sm text-muted-foreground">
                  Gestión completa de tu cafetería
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto px-6 py-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};
