"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Coffee,
  Sparkles,
  RefreshCcw,
  AlertCircle,
} from "lucide-react";
import { usePopularProducts } from "../hooks/useProducts";
import { ProductCard } from "./ProductCard";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function PopularProductsSection() {
  const { data: products, isLoading, isError, refetch } = usePopularProducts();
  const router = useRouter();

  return (
    <section id="menu" className="bg-white py-24 relative overflow-hidden">
      {/* Fondos Decorativos */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-[400px] h-[400px] bg-primary/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Header */}
        <div className="mb-16 text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary/10 text-secondary text-xs font-bold uppercase tracking-[0.2em]"
          >
            <Sparkles size={14} /> Selecciones Premium
          </motion.div>

          <h2 className="text-5xl md:text-6xl font-black text-foreground font-poppins tracking-tight">
            Popular <span className="text-primary italic">Ahora</span>
          </h2>

          <p className="text-muted-foreground max-w-xl mx-auto text-lg font-medium leading-relaxed">
            Descubre los sabores que están conquistando a nuestra comunidad en{" "}
            <span className="text-secondary font-bold">Inkari</span>.
          </p>
        </div>

        {/* Contenido Principal con AnimatePresence para transiciones suaves */}
        <div className="relative min-h-[400px]">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10"
              >
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="bg-card rounded-[2.5rem] p-6 h-[450px] animate-pulse border border-border shadow-sm"
                  >
                    <div className="w-full aspect-square bg-muted rounded-[2rem] mb-6" />
                    <div className="h-6 bg-muted rounded-full w-2/3 mb-4" />
                    <div className="h-4 bg-muted rounded-full w-full mb-8" />
                    <div className="flex justify-between items-center">
                      <div className="h-10 bg-muted rounded-full w-24" />
                      <div className="h-14 w-14 bg-muted rounded-2xl" />
                    </div>
                  </div>
                ))}
              </motion.div>
            ) : isError ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center space-y-6 bg-zinc-50 rounded-[3rem] border-2 border-dashed border-zinc-200"
              >
                <div className="relative">
                  <Coffee size={64} className="text-zinc-300" />
                  <AlertCircle
                    size={24}
                    className="text-secondary absolute -top-2 -right-2 bg-white rounded-full"
                  />
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-primary">
                    ¡Oh, no! Los granos se quedaron dormidos
                  </h3>
                  <p className="text-muted-foreground max-w-md mx-auto font-medium">
                    Parece que tenemos problemas para conectar con nuestro
                    tostador digital. Revisa tu conexión o inténtalo de nuevo.
                  </p>
                </div>

                <Button
                  onClick={() => refetch()}
                  className="bg-primary hover:bg-irish text-white px-8 h-12 rounded-2xl font-bold gap-2 shadow-lg transition-all active:scale-95"
                >
                  <RefreshCcw size={18} /> Reintentar carga
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="products"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10"
              >
                {products?.slice(0, 6).map((product: any, index: number) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer de la sección - Solo se muestra si NO hay error */}
        {!isError && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="mt-20 text-center"
          >
            <button
              onClick={() => router.push(`/ecommerce/menu`)}
              className="group relative inline-flex items-center gap-3 text-lg font-bold text-primary transition-all hover:text-secondary"
            >
              <span>Explorar menú completo</span>
              <div className="p-2 bg-primary group-hover:bg-secondary text-white rounded-full group-hover:translate-x-2 transition-all shadow-lg">
                <ArrowRight size={20} />
              </div>
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
