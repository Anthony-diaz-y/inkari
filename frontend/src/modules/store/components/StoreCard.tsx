'use client';

import { MapPin, Clock, Navigation, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Schedule {
	day: string;
	hours: string;
}

interface StoreCardProps {
	name: string;
	address: string;
	schedule: Schedule[];
	image: string;
	mapUrl: string;
	coordinates: { lat: number; lng: number };
}

export function StoreCard({ name, address, schedule, image, mapUrl, coordinates }: StoreCardProps) {
	return (
		<div className="group bg-white rounded-3xl overflow-hidden border border-border/50 shadow-sm hover:shadow-2xl transition-all duration-500">
			<div className="flex flex-col lg:flex-row h-full">
				{/* LADO DE LA IMAGEN: Con efecto Zoom */}
				<div className="relative w-full lg:w-2/5 h-72 lg:h-auto overflow-hidden">
					<img
						src={image}
						alt={name}
						className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
					/>
					{/* Overlay gradiente para fundir la imagen con el contenido en móvil */}
					<div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent lg:hidden" />

					{/* Badge de "Abierto" o Logo pequeño */}
					<div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm border border-border">
						<p className="text-[10px] font-bold text-primary uppercase tracking-tighter">Sede Oficial Inkari</p>
					</div>
				</div>

				{/* LADO DEL CONTENIDO */}
				<div className="flex-1 p-8 lg:p-12 flex flex-col justify-center">
					<div className="mb-6">
						<h3 className="text-3xl font-black text-primary mb-2 tracking-tight">{name}</h3>
						<div className="flex items-start text-muted-foreground gap-2">
							<MapPin className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
							<p className="text-lg leading-snug">{address}</p>
						</div>
					</div>

					{/* Horarios con estilo de lista Premium */}
					<div className="bg-zinc-50 rounded-2xl p-6 mb-8 border border-zinc-100">
						<div className="flex items-center gap-2 mb-4 text-primary font-bold uppercase text-xs tracking-widest">
							<Clock className="h-4 w-4 text-secondary" />
							Horario de atención
						</div>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
							{schedule &&
								schedule.map((item, i) => (
									<div key={i} className="flex justify-between text-sm border-b border-zinc-200/50 pb-1">
										<span className="font-semibold text-zinc-600">{item.day}</span>
										<span className="text-muted-foreground">{item.hours}</span>
									</div>
								))}
						</div>
					</div>

					{/* Acción principal */}
					<div className="flex items-center gap-4">
						<Button
							asChild
							className="bg-primary hover:bg-irish text-white h-14 px-8 rounded-2xl shadow-lg transition-all hover:scale-105 active:scale-95 group/btn"
							onClick={() => {
								// Intentamos obtener ubicación actual del navegador para la ruta
								if ('geolocation' in navigator) {
									navigator.geolocation.getCurrentPosition(
										(position) => {
											const { latitude, longitude } = position.coords;
											// Ruta desde mi ubicación exacta hasta la tienda
											const googleUrl = `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${coordinates.lat},${coordinates.lng}&travelmode=driving`;
											window.open(googleUrl, '_blank');
										},
										() => {
											// Fallback: Si el usuario niega GPS, solo abre la ubicación de la tienda
											window.open(mapUrl, '_blank');
										},
									);
								} else {
									window.open(mapUrl, '_blank');
								}
							}}
						>
							<div rel="noopener noreferrer" className="flex items-center gap-3">
								<Navigation className="h-5 w-5" />
								<span className="text-base font-bold">Cómo llegar</span>
								<ArrowRight className="h-4 w-4 ml-2 opacity-0 -translate-x-2 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all" />
							</div>
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
}
