import { MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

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
    <div className="bg-white mb-20 mt-20 rounded-2xl shadow-md hover:shadow-2xl overflow-hidden border border-gray-100 transition-all duration-300 hover:-translate-y-1">

      {/* Imagen */}
      <div className="relative">
        <img src={image} alt={name} className="w-full h-70 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
      </div>

      {/* Contenido */}
      <div className="p-6 ">
        <h3 className="text-2xl text-center font-semibold text-[#1e3932] mb-3">{name}</h3>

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
            {schedule && schedule.map((item, i) => (
              <li key={i}>
                <span className="font-medium">{item.day}:</span> {item.hours}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3 mt-4">
            <a 
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block  px-6 py-2 rounded-full font-medium "
            >
              <Button className="w-full sm:w-auto border-2 border-[#5B3C29] bg-[#5B3C29] hover:bg-white text-white hover:text-black  h-13 px-8 text-base rounded-full shadow-lg cursor-pointer">
                Ver ubicación
                </Button>
              
            </a>
                  
        </div>

        
      </div>
    </div>
  );
}
