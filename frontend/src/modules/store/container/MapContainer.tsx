'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Search, MapPin, ArrowRight, Coffee, X, Clock, UtensilsCrossed } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { stores } from '../adapters/StoreData';

const StoreMap = dynamic(() => import('../components/StoreMap'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex flex-col items-center justify-center bg-muted/30">
      <Coffee className="size-10 text-secondary animate-bounce mb-4" />
      <p className="font-bold text-primary animate-pulse">Preparando el mapa...</p>
    </div>
  ),
});

export const MapContainer = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStoreId, setSelectedStoreId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredStores = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return stores.filter(s => s.name.toLowerCase().includes(term) || s.address.toLowerCase().includes(term));
  }, [searchTerm]);

  const selectedStore = useMemo(() => stores.find(s => s.id === selectedStoreId), [selectedStoreId]);

  const handleDirections = (store: typeof stores[0]) => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => window.open(`https://www.google.com/maps/dir/?api=1&origin=${pos.coords.latitude},${pos.coords.longitude}&destination=${store.coordinates.lat},${store.coordinates.lng}&travelmode=driving`, '_blank'),
        () => window.open(store.mapUrl, '_blank')
      );
    } else {
      window.open(store.mapUrl, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 top-[80px] w-full flex flex-col lg:grid lg:grid-cols-[400px_1fr] bg-background overflow-hidden">
      {/* Estilos de Scroll */}
      <style dangerouslySetInnerHTML={{ __html: `
        .custom-sidebar-scroll {
          scrollbar-width: auto;
          scrollbar-color: #B76B39 rgba(0,0,0,0.05);
        }
        .custom-sidebar-scroll::-webkit-scrollbar {
          width: 8px;
          display: block !important;
        }
        .custom-sidebar-scroll::-webkit-scrollbar-track {
          background: rgba(0,0,0,0.05);
          border-radius: 10px;
        }
        .custom-sidebar-scroll::-webkit-scrollbar-thumb {
          background-color: #B76B39;
          border-radius: 10px;
          border: 2px solid transparent;
          background-clip: content-box;
        }
        .custom-sidebar-scroll::-webkit-scrollbar-thumb:hover {
          background-color: #8E532D;
        }
      `}} />

      <aside className="h-full flex flex-col border-r border-border bg-card shadow-2xl z-30 min-h-0">
        <div className="p-6 bg-primary text-primary-foreground shadow-lg shrink-0">
          <div className="flex items-center gap-2 mb-4 mt-2">
            <div className="p-2 bg-secondary rounded-lg"><MapPin className="size-5 text-white" /></div>
            <h2 className="text-xl font-bold tracking-tight text-white">Explora Inkari</h2>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="¿Qué distrito buscas?" 
              className="pl-10 bg-white text-black border-none rounded-xl"
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Contenedor de lista con scroll forzado */}
        <div className="flex-1 overflow-y-auto custom-sidebar-scroll bg-zinc-50/30 min-h-0">
          <AnimatePresence mode="popLayout">
            {filteredStores.map((store) => (
              <motion.div
                layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                key={store.id} onClick={() => setSelectedStoreId(store.id)}
                className={`p-6 border-b border-border/40 cursor-pointer transition-all relative ${selectedStoreId === store.id ? 'bg-white shadow-lg z-10' : 'hover:bg-white/60'}`}
              >
                {selectedStoreId === store.id && (
                  <motion.div layoutId="active-bar" className="absolute left-0 top-0 bottom-0 w-1.5 bg-secondary shadow-[2px_0_10px_rgba(183,107,57,0.3)]" />
                )}
                <h3 className={`font-black tracking-tight ${selectedStoreId === store.id ? 'text-secondary text-xl' : 'text-primary'}`}>{store.name}</h3>
                <p className="text-sm text-muted-foreground mt-2 flex items-start gap-2 leading-snug"><MapPin className="size-4 shrink-0 text-secondary" /> {store.address}</p>
                
                {selectedStoreId === store.id && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mt-5 flex gap-3 overflow-hidden">
                    <Button className="flex-1 bg-primary text-white font-bold rounded-xl h-11" onClick={(e) => { e.stopPropagation(); handleDirections(store); }}>
                      Llegar <ArrowRight className="ml-2 size-4" />
                    </Button>
                    <Button variant="outline" className="flex-1 border-primary/20 text-primary font-bold rounded-xl h-11" onClick={(e) => { e.stopPropagation(); setIsModalOpen(true); }}>
                      Detalles
                    </Button>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </aside>

      <main className="relative flex-1 bg-muted z-10">
        <StoreMap stores={filteredStores} selectedStoreId={selectedStoreId} onStoreSelect={setSelectedStoreId} />
      </main>

      <AnimatePresence>
        {isModalOpen && selectedStore && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="relative w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl p-8 border border-zinc-100">
              <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 p-2 hover:bg-zinc-100 rounded-full text-zinc-400"><X className="size-5" /></button>
              <h2 className="text-2xl font-black text-primary tracking-tight mb-6 mt-7">{selectedStore.name}</h2>
              <div className="space-y-5 mb-8">
                <div className="flex gap-4"><MapPin className="size-5 text-secondary shrink-0" /><div><p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Ubicación</p><p className="text-sm text-primary font-medium">{selectedStore.address}</p></div></div>
                <div className="flex gap-4"><Clock className="size-5 text-secondary shrink-0" /><div className="flex-1">
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Horarios</p>
                  <div className="space-y-1.5 bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                    {selectedStore.schedule.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-xs"><span className="text-zinc-500">{item.day}</span><span className="font-bold text-primary">{item.hours}</span></div>
                    ))}
                  </div>
                </div></div>
              </div>
              <Link href="/ecommerce/menu" className="w-full">
                <Button className="w-full bg-secondary hover:bg-[#8e532d] text-white rounded-2xl h-16 font-black shadow-xl shadow-secondary/20 flex gap-3 group">
                  VER EL MENÚ <Coffee className="size-5 group-hover:rotate-12 transition-transform" />
                </Button>
              </Link>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};