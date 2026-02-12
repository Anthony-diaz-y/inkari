"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CartItem, useCartStore } from "@/modules/cart/store/cartStore";
import { motion } from "framer-motion";
import { ShoppingCart, Star } from "lucide-react";
import { useState } from "react";
import { PopularProduct } from "../types/popular-products.type";
import { ProductModal } from "./ProductModal";

interface ProductCardProps {
  product: PopularProduct;
  index: number;
}

export const ProductCard = ({ product, index }: ProductCardProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const categoryDisplayName = product.category?.name.includes("-")
    ? product.category.name.split("-")[1]
    : product.category?.name;

  const handleAddToCart = (selection: any) => {
    // Generar el string de extras para el ID único
    const extrasIds =
      selection.extras
        ?.map((e: any) => e.id)
        .sort((a: number, b: number) => a - b)
        .join("-") || "";

    // Tamaño, usar 'base' si no hay tamaño seleccionado
    const sizeId = selection.size?.id || "base";

    // ID único combinando productId, sizeId y extrasIds
    const uniqueId = `${selection.productId}-${sizeId}${extrasIds ? "-" + extrasIds : ""}`;

    const cartItem: CartItem = {
      id: uniqueId,
      productId: selection.productId,
      name: selection.name,
      image: selection.image,
      price: selection.unitPrice,
      quantity: selection.quantity,
      sizeId: selection.size?.id,
      sizeName: selection.size?.name,
      customizations: selection.extras.map((e: any) => ({
        id: e.id,
        name: e.name,
        priceModifier: parseFloat(e.priceModifier || "0"),
      })),
    };

    addItem(cartItem);
    setIsModalOpen(false);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1, duration: 0.5 }}
        viewport={{ once: true }}
        className="bg-card group relative rounded-[2.5rem] p-5 shadow-sm hover:shadow-2xl transition-all duration-500 border border-border/50 hover:-translate-y-2 overflow-hidden flex flex-col h-full"
      >
        {/* Badge de Categoría */}
        <div className="absolute top-8 left-8 z-10">
          <Badge className="bg-white/90 backdrop-blur-md text-primary border-none shadow-md font-bold text-[10px] uppercase tracking-widest px-3 py-1">
            {categoryDisplayName || "Original"}
          </Badge>
        </div>

        {/* Imagen */}
        <div className="relative mb-5 rounded-[2rem] overflow-hidden aspect-square bg-spanish/10 shrink-0">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />

          <div className="absolute bottom-4 right-4 bg-primary/90 text-white px-3 py-1.5 rounded-full flex items-center gap-1.5 backdrop-blur-sm shadow-xl">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-bold font-poppins">4.9</span>
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col flex-1 px-2 justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5 min-h-[22px]">
              {product.customizations.length > 0 && (
                <span className="text-[9px] font-black uppercase text-secondary bg-secondary/10 px-2 py-0.5 rounded-full tracking-wider">
                  Personalizable
                </span>
              )}
              {product.sizes.length > 0 && (
                <span className="text-[9px] font-black uppercase text-beaver bg-beaver/10 px-2 py-0.5 rounded-full tracking-wider">
                  {product.sizes.length} Tamaños
                </span>
              )}
            </div>
            <h3 className="font-poppins font-bold text-foreground text-xl capitalize leading-tight group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            <p className="text-muted-foreground text-[13px] line-clamp-2 italic font-medium leading-snug">
              {product.description ||
                "Inspiración artesanal en cada gota servida."}
            </p>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-[0.15em]">
                {product.sizes?.length > 0 ? "Desde" : "Precio"}
              </span>
              <p className="text-2xl font-black text-primary font-poppins tracking-tight">
                <span className="text-sm font-bold mr-0.5">S/</span>
                {parseFloat(product.basePrice).toFixed(2)}
              </p>
            </div>

            <Button
              onClick={() => setIsModalOpen(true)}
              size="icon"
              className="rounded-2xl bg-secondary hover:bg-primary text-white h-14 w-14 shadow-lg transition-all duration-300 active:scale-90"
            >
              <ShoppingCart className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </motion.div>

      {/* MODAL */}
      <ProductModal
        product={product}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddToCart={handleAddToCart}
      />
    </>
  );
};
