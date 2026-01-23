'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Search, MapPin, Navigation, ArrowRight, Coffee } from 'lucide-react';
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

	const filteredStores = useMemo(() => {
		const term = searchTerm.toLowerCase();
		return stores.filter((s) => s.name.toLowerCase().includes(term) || s.address.toLowerCase().includes(term));
	}, [searchTerm]);

	return (
		<div className="fixed inset-0 top-[80px] w-full flex flex-col lg:grid lg:grid-cols-[400px_1fr] bg-background overflow-hidden">
			{/* Sidebar de Tiendas */}
			<aside className="h-full flex flex-col  border-r border-border bg-card shadow-2xl z-30">
				{/* Header */}
				<div className="p-6 bg-primary text-primary-foreground shadow-lg">
					<div className="flex items-center gap-2 mb-4">
						<div className="p-2 bg-secondary rounded-lg">
							<MapPin className="size-5 text-white" />
						</div>
						<h2 className="text-xl  font-bold tracking-tight">Explora Inkari</h2>
					</div>
					<div className="relative group">
						<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
						<Input
							placeholder="¿Qué distrito buscas?"
							className="pl-10 bg-white text-black border-none ring-offset-secondary focus-visible:ring-secondary rounded-xl"
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
					</div>
				</div>

				{/* Lista de Resultados */}
				<div className="flex-1 overflow-y-auto custom-scrollbar bg-zinc-50/30">
					<AnimatePresence mode="popLayout">
						{filteredStores.map((store) => (
							<motion.div
								layout
								initial={{ opacity: 0, y: 10 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, scale: 0.95 }}
								key={store.id}
								onClick={() => setSelectedStoreId(store.id)}
								className={`p-6 border-b border-border/40 cursor-pointer transition-all relative ${
									selectedStoreId === store.id ? 'bg-white shadow-lg z-10' : 'hover:bg-white/60'
								}`}
							>
								{/* Barra de estado lateral */}
								{selectedStoreId === store.id && (
									<motion.div
										layoutId="active-inkari-bar"
										className="absolute left-0 top-0 bottom-0 w-1.5 bg-secondary shadow-[2px_0_10px_rgba(183,107,57,0.3)]"
									/>
								)}

								<div className="flex justify-between items-start">
									<div className="flex-1">
										<h3
											className={`font-black tracking-tight transition-all ${
												selectedStoreId === store.id ? 'text-secondary text-xl' : 'text-primary'
											}`}
										>
											{store.name}
										</h3>
										<p className="text-sm text-muted-foreground mt-2 flex items-start gap-2 leading-snug">
											<MapPin className="size-4 shrink-0 text-secondary" />
											{store.address}
										</p>
									</div>
								</div>

								{/* Acciones con Micro-interacciones */}
								<AnimatePresence>
									{selectedStoreId === store.id && (
										<motion.div
											initial={{ height: 0, opacity: 0, marginTop: 0 }}
											animate={{ height: 'auto', opacity: 1, marginTop: 20 }}
											exit={{ height: 0, opacity: 0, marginTop: 0 }}
											className="overflow-hidden"
										>
											<div className="flex gap-3">
												<Button
													className="flex-1 bg-primary hover:bg-irish text-white font-bold rounded-xl h-11 transition-transform active:scale-95"
													asChild
												>
													<button
														onClick={() => {
															// Intentamos obtener ubicación actual del navegador para la ruta
															if ('geolocation' in navigator) {
																navigator.geolocation.getCurrentPosition(
																	(position) => {
																		const { latitude, longitude } = position.coords;
																		// Ruta desde mi ubicación exacta hasta la tienda
																		const googleUrl = `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${store.coordinates.lat},${store.coordinates.lng}&travelmode=driving`;
																		window.open(googleUrl, '_blank');
																	},
																	() => {
																		// Fallback: Si el usuario niega GPS, solo abre la ubicación de la tienda
																		window.open(store.mapUrl, '_blank');
																	},
																);
															} else {
																window.open(store.mapUrl, '_blank');
															}
														}}
													>
														Llegar ahora <ArrowRight className="ml-2 size-4" />
													</button>
												</Button>
												<Button
													variant="outline"
													className="flex-1  border-primary/20 text-primary font-bold cursor-pointer rounded-xl h-11"
												>
													Detalles
												</Button>
											</div>
										</motion.div>
									)}
								</AnimatePresence>
							</motion.div>
						))}
						{filteredStores.length === 0 && (
							<motion.div
								key="empty" // Key importante para AnimatePresence
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0 }}
								className="flex flex-col items-center justify-center py-20 px-6 text-center"
							>
								<div className="bg-secondary/10 p-6 rounded-full mb-4">
									<Coffee className="size-10 text-secondary/40 animate-pulse" />
								</div>
								<h3 className="text-primary font-bold text-lg mb-2 tracking-tight">No encontramos esa sede</h3>
								<p className="text-muted-foreground text-sm mb-6 max-w-[200px]">Intenta buscando por otro distrito.</p>
								<Button
									variant="outline"
									onClick={() => setSearchTerm('')}
									className="border-secondary text-secondary hover:bg-secondary hover:text-white rounded-xl transition-all font-bold"
								>
									Ver todas las tiendas
								</Button>
							</motion.div>
						)}
					</AnimatePresence>
				</div>
			</aside>

			{/* Mapa */}
			<main className="relative flex-1 bg-muted">
				<StoreMap stores={filteredStores} selectedStoreId={selectedStoreId} onStoreSelect={setSelectedStoreId} />
			</main>
		</div>
	);
};
