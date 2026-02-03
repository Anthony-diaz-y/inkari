'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { renderToStaticMarkup } from 'react-dom/server';
import { Coffee, Crosshair, Navigation, RotateCcw } from 'lucide-react';
import { Store } from '../adapters/StoreData';

interface StoreMapProps {
	stores: Store[];
	selectedStoreId: number | null;
	onStoreSelect: (id: number) => void;
}

// Componente para manejar la lógica de geolocalización
function MapControls({ onReset }: { onReset: () => void }) {
	const map = useMap();
	const locationCircleRef = useRef<L.Circle | null>(null);
	const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

	const defaultCenter: [number, number] = [-12.0464, -77.0428];

	const handleLocate = (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();

		map.locate({ setView: false, enableHighAccuracy: true });

		map.once('locationfound', (e) => {
			map.flyTo(e.latlng, 16, { duration: 2 });
			setUserCoords(e.latlng);

			if (locationCircleRef.current) {
				map.removeLayer(locationCircleRef.current);
			}

			const newCircle = L.circle(e.latlng, {
				radius: 25,
				color: '#b76b39',
				fillColor: '#b76b39',
				fillOpacity: 0.1,
				weight: 1.5,
			}).addTo(map);

			newCircle
				.bindTooltip('Estás por aquí', {
					permanent: true,
					direction: 'top',
					className: 'bg-primary text-white border-none rounded-lg px-2 py-1 text-xs font-bold',
				})
				.openTooltip();

			locationCircleRef.current = newCircle;
		});
	};

	const handleReset = (e: React.MouseEvent) => {
		e.preventDefault();
		if (locationCircleRef.current) {
			map.removeLayer(locationCircleRef.current);
			locationCircleRef.current = null;
		}
		map.flyTo(defaultCenter, 12, { duration: 1.5 });
		onReset(); // Avisamos al padre para deseleccionar tienda
	};

	return (
		<div className="absolute top-6 right-6 z-[500] flex flex-col gap-3 pointer-events-auto">
			{/* Botón Mi Ubicación */}
			<button
				type="button"
				onClick={handleLocate}
				className="bg-white p-4 rounded-2xl shadow-2xl border border-border/40 text-primary hover:text-secondary hover:scale-110 active:scale-95 transition-all duration-300 group"
			>
				<Crosshair size={22} />
			</button>

			{/* Botón Resetear Mapa */}
			<button
				type="button"
				onClick={handleReset}
				className="bg-white p-4 rounded-2xl shadow-2xl border border-border/40 text-primary hover:text-secondary hover:scale-110 active:scale-95 transition-all duration-300"
			>
				<RotateCcw size={22} />
			</button>
		</div>
	);
}

// Icono personalizado
const createCupIcon = (isSelected: boolean) => {
	const primaryColor = isSelected ? '#b76b39' : '#5e3e2b';
	const iconHtml = renderToStaticMarkup(
		<div
			className={`relative flex items-center justify-center w-12 h-12 bg-white rounded-full shadow-xl border-[3px] transition-all duration-500 ${isSelected ? 'border-secondary scale-110' : 'border-primary/40'}`}
		>
			<Coffee size={22} color={primaryColor} strokeWidth={2.5} fill={isSelected ? primaryColor : 'none'} fillOpacity={0.1} />
			<div
				className={`absolute -bottom-2 w-3 h-3 bg-white rotate-45 border-r-[3px] border-b-[3px] ${isSelected ? 'border-secondary' : 'border-primary/40'}`}
			/>
		</div>,
	);
	return L.divIcon({
		className: 'custom-pin',
		html: iconHtml,
		iconSize: [48, 48],
		iconAnchor: [24, 48],
		popupAnchor: [0, -52],
	});
};

function MapUpdater({ center }: { center: [number, number] }) {
	const map = useMap();
	useEffect(() => {
		if (center && map) {
			map.flyTo(center, 15, { duration: 1.5 });
		}
	}, [center, map]);
	return null;
}

export default function StoreMap({ stores, selectedStoreId, onStoreSelect }: StoreMapProps) {
	const [mounted, setMounted] = useState(false);
	const [mapKey, setMapKey] = useState(0); // Clave para forzar re-render

	useEffect(() => {
		setMounted(true);
		// Generamos una clave única al montar
		setMapKey(Math.random());

		return () => {
			setMounted(false);
		};
	}, []);

	const defaultCenter: [number, number] = [-12.0464, -77.0428];
	const center = useMemo(() => {
		const selectedStore = stores.find((s) => s.id === selectedStoreId);
		return selectedStore ? ([selectedStore.coordinates.lat, selectedStore.coordinates.lng] as [number, number]) : defaultCenter;
	}, [selectedStoreId, stores]);

	// Si no está montado, mostramos un placeholder con el mismo tamaño para evitar saltos de layout
	if (!mounted) return <div className="h-full w-full bg-[#f5efe5]" />;

	return (
		<div className="h-full w-full relative" id="inkari-map-wrapper">
			<MapContainer
				key={mapKey}
				center={defaultCenter}
				zoom={12}
				scrollWheelZoom={true}
				className="h-full w-full outline-none"
				zoomControl={false}
			>
				<TileLayer attribution="&copy; CARTO" url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />

				<MapUpdater center={center} />

				<MapControls onReset={() => onStoreSelect(0)} />

				{stores.map((store) => (
					<Marker
						key={store.id}
						position={[store.coordinates.lat, store.coordinates.lng]}
						icon={createCupIcon(selectedStoreId === store.id)}
						eventHandlers={{ click: () => onStoreSelect(store.id) }}
					>
						<Popup closeButton={false}>
							<div className="flex flex-col items-center p-1">
								<span className="font-bold text-primary text-sm">{store.name}</span>
								
								{/* <span className="text-[10px] text-secondary font-bold uppercase">Café Inkari</span> */}
							</div>
						</Popup>
					</Marker>
				))}

				<ZoomControl position="bottomright" />
			</MapContainer>
		</div>
	);
}
