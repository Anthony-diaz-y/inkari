import { MapPin, Clock } from "lucide-react";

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
}

export function StoreCard({ name, address, schedule, image, mapUrl }: StoreCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-2xl overflow-hidden border border-gray-100 transition-all duration-300 mb-10 hover:-translate-y-1">

      {/* Imagen */}
      <div className="relative">
        <img src={image} alt={name} className="w-full h-64 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
      </div>

      {/* Contenido */}
      <div className="p-6">
        <h3 className="text-2xl font-semibold text-[#1e3932] mb-3">{name}</h3>

        <p className="flex items-center text-gray-600 mb-2">
          <MapPin className="h-5 w-5 text-accent mr-2" />
          {address}
        </p>

        <div className="text-gray-500 mb-4">
          <p className="flex items-center font-medium mb-1">
            <Clock className="h-5 w-5 text-accent mr-2" />
            Horario de atención:
          </p>
          <ul className="ml-7 list-disc">
            {schedule.map((item, i) => (
              <li key={i}>
                <span className="font-medium">{item.day}:</span> {item.hours}
              </li>
            ))}
          </ul>
        </div>

        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block bg-coffee-dark hover:bg-coffee-dark/90 text-coffee-cream px-6 py-2 rounded-full font-medium  transition-colors"
        >
          Ver ubicación
        </a>
      </div>
    </div>
  );
}
