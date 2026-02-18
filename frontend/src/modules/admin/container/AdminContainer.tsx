'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/shared/lib/utils';
import { AdminSidebar } from '../components/AdminSidebar';
import { useSidebar } from '../hooks/useSidebar';
import { ProductosContainer } from './ProductosContainer';
import { CategoriasContainer } from './CategoriasContainer';
import { DashboardContainer } from './DashboardContainer';
import { ProfileViewPage } from '../pages/ProfileViewPage';
import { ProfileEditPage } from '../pages/ProfileEditPage';
import { ManageSizesWrapper } from './ManageSizesWrapper';
import { SizesContainer } from './SizesContainer';
import { CouponContainer } from './CouponContainer';
import { OrdersAdminContainer } from './OrdersAdminContainer';
import { CustomizationCategoriesContainer } from './CustomizationCategoriesContainer';
import { ProductosPersonalizadosContainer } from './ProductosPersonalizadosContainer';

/**
 * StockAlertContainer: Este componente maneja la lógica de fetch al backend.
 * Si el backend responde con éxito y hay productos (stock <= 2), 
 * este container disparará el StockAlertModal automáticamente.
 */
import { StockAlertContainer } from './StockAlertContainer';

export const AdminContainer = () => {
  const { isCollapsed, toggleSidebar, skipTransition } = useSidebar();
  const pathname = usePathname();
  const [skipNavTransition, setSkipNavTransition] = useState(false);

  // Desactiva las transiciones brevemente cuando cambia la ruta para evitar parpadeos
  useEffect(() => {
    setSkipNavTransition(true);
    const t = setTimeout(() => setSkipNavTransition(false), 220);
    return () => clearTimeout(t);
  }, [pathname]);

  // Determinar qué componente renderizar basado en la ruta
  const renderContent = () => {
    switch (pathname) {
      case '/admin/productos':
        return <ProductosContainer />;
      case '/admin/categorias':
        return <CategoriasContainer />;
      case '/admin/coupons':
        return <CouponContainer />;
      case '/admin/orders':
        return <OrdersAdminContainer />;
      case '/admin/personalizados':
        return <ProductosPersonalizadosContainer />;
      case '/admin/opcionespersonalizados':
        return <CustomizationCategoriesContainer />;
      case '/admin/tamanos':
        return <SizesContainer />;
      case '/admin/productos/tamanos': // Ruta para la gestión avanzada de tamaños
        return <ManageSizesWrapper />;
      case '/admin/dashboard':
        return <DashboardContainer />;
      case '/admin/perfil':
        return <ProfileViewPage />;
      case '/admin/perfil/editar':
        return <ProfileEditPage />;
      default:
        return <DashboardContainer />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex overflow-hidden">
      {/* Modal
      */}
      <StockAlertContainer />

      {/* Sidebar */}
      <AdminSidebar isCollapsed={isCollapsed} onToggle={toggleSidebar} skipTransition={skipTransition} />

      {/* Main Content */}
      <div
        className={cn(
          'flex-1 flex flex-col min-w-0',
          !skipNavTransition && !skipTransition && 'transition-all duration-300 ease-in-out',
          isCollapsed ? 'ml-20' : 'ml-64',
        )}
      >
        {/* Header */}
        <header className={cn('border-b border-border bg-card shadow-sm', skipTransition && 'transition-none')}>
          <div className="px-6 py-6">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-3">
                <Image src={'/logo-inkari.png'} alt="Logo" width={70} height={70} priority />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Panel Administrativo</h1>
                <p className="text-sm text-muted-foreground">Gestión completa de tu cafetería</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className={cn('flex-1 overflow-y-auto px-6 py-8', skipTransition && 'transition-none')}>
          {renderContent()}
        </main>
      </div>
    </div>
  );
};