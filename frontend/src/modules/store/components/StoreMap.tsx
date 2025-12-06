import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { renderToStaticMarkup } from "react-dom/server"; 
import { Coffee } from "lucide-react"; // Importamos el icono directamente
import { Store } from "../adapters/StoreData";

// Icono de taza
const createCupIcon = (isSelected: boolean) => {
 
  const borderColor = isSelected ? "border-[#1e3932]" : "border-[#5B3C29]";
  const iconColor = isSelected ? "#1e3932" : "#5B3C29";
  
  // Clases para la animación y tamaño
  const scaleClass = isSelected ? "scale-125" : "scale-100";
  const zIndex = isSelected ? 1000 : 1;

  // Convertir el icono Lucide a HTML string
  const iconHtml = renderToStaticMarkup(
    <Coffee 
      size={24} 
      color={iconColor} 
      strokeWidth={2.5}
      fill={isSelected ? iconColor : "none"} 
      fillOpacity={0.2}
    />
  );

  // El DivIcon de Leaflet con ese HTML
  return L.divIcon({
    className: "", // Clase vacía para evitar estilos default
    html: `
      <div class="
        relative flex items-center justify-center 
        w-11 h-11 bg-white rounded-full shadow-lg 
        border-[3px] ${borderColor} 
        transform transition-transform duration-300 ease-out 
        ${scaleClass}
      " style="z-index: ${zIndex};">
        ${iconHtml}
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 44], 
    popupAnchor: [0, -48], //Para centrar el icono
  });
};

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 15, { duration: 1.5 });
  }, [center, map]);
  return null;
}

interface StoreMapProps {
  stores: Store[];
  selectedStoreId: number | null;
  onStoreSelect: (id: number) => void;
}

//Posicion default del mapa
export default function StoreMap({ stores, selectedStoreId, onStoreSelect }: StoreMapProps) {
  const defaultCenter: [number, number] = [-12.0464, -77.0428];
  
  const selectedStore = stores.find((s) => s.id === selectedStoreId);
  const center = selectedStore 
    ? [selectedStore.coordinates.lat, selectedStore.coordinates.lng] as [number, number]
    : defaultCenter;

  return (
    <MapContainer 
      center={defaultCenter} 
      zoom={11} 
      className="h-full w-full outline-none z-0 bg-gray-100"
      zoomControl={false} 
    >
      {/* De aqui saco el mapa */}
      <TileLayer
        attribution='&copy; CARTO'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />
      
      <MapUpdater center={center} />

      {stores.map((store) => (
        <Marker
          key={store.id}
          position={[store.coordinates.lat, store.coordinates.lng]}
          icon={createCupIcon(selectedStoreId === store.id)}
          eventHandlers={{ click: () => onStoreSelect(store.id) }}
        >
          <Popup closeButton={false} className="font-sans">
             <div className="text-center font-bold text-[#5B3C29] text-sm px-2">
                {store.name}
             </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
