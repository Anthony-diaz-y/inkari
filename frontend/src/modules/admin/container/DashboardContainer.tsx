"use client";

import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Package } from "lucide-react";
import { Card } from "@/components/ui/card";

export const DashboardContainer = () => {
  // TODO: Implementar lógica del dashboard con datos reales
  const stats = [
    {
      title: "Ventas Totales",
      value: "$12,450",
      change: "+12.5%",
      trend: "up",
      icon: DollarSign,
    },
    {
      title: "Pedidos",
      value: "342",
      change: "+8.2%",
      trend: "up",
      icon: ShoppingCart,
    },
    {
      title: "Clientes",
      value: "1,234",
      change: "+5.1%",
      trend: "up",
      icon: Users,
    },
    {
      title: "Productos",
      value: "156",
      change: "-2.3%",
      trend: "down",
      icon: Package,
    },
  ];

  return (
    <>
      {/* Page Title */}
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-foreground">Dashboard</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Vista general de tu negocio
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const isPositive = stat.trend === "up";
          
          return (
            <Card key={stat.title} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-[#F2EDE3] rounded-lg">
                  <Icon className="h-6 w-6 text-[#5B3C29]" />
                </div>
                <div
                  className={`flex items-center gap-1 text-sm font-medium ${
                    isPositive ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="h-4 w-4" />
                  ) : (
                    <TrendingDown className="h-4 w-4" />
                  )}
                  {stat.change}
                </div>
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-1">
                {stat.value}
              </h3>
              <p className="text-sm text-muted-foreground">{stat.title}</p>
            </Card>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Ventas por Mes
          </h3>
          <div className="h-64 flex items-center justify-center bg-[#FBF9F4] rounded-lg">
            <p className="text-muted-foreground">
              Gráfico de ventas (pendiente de implementar)
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Productos Más Vendidos
          </h3>
          <div className="h-64 flex items-center justify-center bg-[#FBF9F4] rounded-lg">
            <p className="text-muted-foreground">
              Gráfico de productos (pendiente de implementar)
            </p>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="p-6 mt-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Actividad Reciente
        </h3>
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-[#FBF9F4] rounded-lg">
            <div className="p-2 bg-[#5B3C29] rounded-full">
              <ShoppingCart className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                Nuevo pedido recibido
              </p>
              <p className="text-xs text-muted-foreground">Hace 5 minutos</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 bg-[#FBF9F4] rounded-lg">
            <div className="p-2 bg-[#5B3C29] rounded-full">
              <Package className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                Producto agregado: Café Especial
              </p>
              <p className="text-xs text-muted-foreground">Hace 1 hora</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 bg-[#FBF9F4] rounded-lg">
            <div className="p-2 bg-[#5B3C29] rounded-full">
              <Users className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                Nuevo cliente registrado
              </p>
              <p className="text-xs text-muted-foreground">Hace 2 horas</p>
            </div>
          </div>
        </div>
      </Card>
    </>
  );
};

