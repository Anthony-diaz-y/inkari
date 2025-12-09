"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { Search, MapPin, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { stores } from "../adapters/StoreData";

//Esto lo saque de la ia creo que es para que aparezca algo cuando termina de cargar el mapa
const StoreMap = dynamic(() => import("../components/StoreMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-gray-50 text-[#5B3C29]">
      <p>Cargando mapa...</p>
    </div>
  ),
});

export const MapContainer = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStoreId, setSelectedStoreId] = useState<number | null>(null);

  const filteredStores = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return stores.filter(
      (store) =>
        store.name.toLowerCase().includes(term) ||
        store.address.toLowerCase().includes(term)
    );
  }, [searchTerm]);

  // Estilo común para los botones que reutilice
  const buttonStyle = "flex-1 bg-[#5B3C29] text-white border-2 border-[#5B3C29] rounded-full h-9 text-sm font-medium shadow-sm hover:bg-white hover:text-black transition-colors duration-200";

  return (
    // Usamos 'fixed inset-0 top-[80px]' para anclar el contenedor 
    <div className="fixed inset-0 top-[80px] w-full flex flex-col lg:flex-row bg-white overflow-hidden">
      
      {/*Columna tiendas */}
      <div className="w-full lg:w-[420px] h-full flex flex-col border-r border-gray-200 bg-white shadow-xl z-20">
        
        {/* Buscador */}
        <div className="p-6 bg-[#5B3C29] text-white shrink-0">
          <h2 className="text-xl font-bold mb-3">Nuestras Tiendas</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black" />
            <Input
              placeholder="Buscar distrito..."
              className="pl-10 bg-white text-black placeholder:text-black border-none rounded-lg h-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Lista con el scroll interno */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {filteredStores.map((store) => (
            <div
              key={store.id}
              onClick={() => setSelectedStoreId(store.id)}
              className={`p-6 border-b border-gray-100 cursor-pointer transition-colors ${
                selectedStoreId === store.id 
                  ? "bg-[#F9F5F1] border-l-[6px] border-l-[#1e3932] pl-[18px]" 
                  : "bg-white hover:bg-gray-50 border-l-[6px] border-l-transparent"
              }`}
            >
              <h3 className={`font-bold text-lg mb-1 ${selectedStoreId === store.id ? 'text-[#1e3932]' : 'text-gray-800'}`}>
                {store.name}
              </h3>
              
              <p className="text-sm text-gray-500 mb-2 flex items-start">
                <MapPin className="h-4 w-4 mr-1.5 mt-0.5 shrink-0 text-[#5B3C29]" />
                {store.address}
              </p>
              
              {/* Botones Desplegables */}
              {selectedStoreId === store.id && (
                <div className="mt-4 flex gap-2 animate-in fade-in slide-in-from-top-1 duration-300">
                    <Button asChild className={buttonStyle}>
                      <a href={store.mapUrl} target="_blank" rel="noopener noreferrer">
                        Cómo llegar
                      </a>
                    </Button>
                    <Button asChild className={buttonStyle}>
                      <a href="/store">Ver detalles</a>
                    </Button>
                </div>
              )}
            </div>
          ))}
          
          {/* Mensaje "No encontrado" y el boton para ver todas */}
          {filteredStores.length === 0 && (
            <div className="p-10 text-center flex flex-col items-center gap-4">
              <p className="text-gray-400">No se encontraron tiendas.</p>
              <Button 
                className={buttonStyle}
                onClick={() => setSearchTerm("")}
              >
                Ver todas las tiendas
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Columna mapa  */}
      <div className="flex-1 h-full bg-gray-100 relative">
         <StoreMap 
            stores={filteredStores} 
            selectedStoreId={selectedStoreId} 
            onStoreSelect={setSelectedStoreId}
         />
      </div>

    </div>
  );
};

