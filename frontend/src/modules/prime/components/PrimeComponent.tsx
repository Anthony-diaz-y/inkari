import React from "react";

/**
 * Tarjeta de Beneficio Individual de Inkari Prime
 * Diseñada para transmitir una experiencia premium con bordes suaves y sombras elegantes.
 */
export function BenefitCard({ title, description, icon }: { title: string, description: string, icon: React.ReactNode }) {
  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col items-center text-center group">
      <div className="w-16 h-16 bg-[#F9F5F1] rounded-2xl flex items-center justify-center text-[#5B3C29] mb-6 group-hover:bg-[#5B3C29] group-hover:text-white transition-colors duration-300">
        {icon}
      </div>
      <h4 className="font-bold text-xl text-[#5B3C29] mb-3 tracking-tight  uppercase">{title}</h4>
      <p className="flex items-center text-gray-600 mb-2 justify-center text-center leading-relaxed">
        {description}
      </p>
    </div>
  );
}

/**
 * Paso del proceso (1, 2, 3)
 * Mantiene la jerarquía visual y la tipografía robusta de la marca.
 */
export function PrimeStep({ number, title, desc }: { number: string, title: string, desc: string }) {
  return (
    <div className="flex flex-col items-center text-center px-4 group">
      <div className="w-14 h-14 rounded-full border-2 border-[#5B3C29] flex items-center justify-center text-[#5B3C29] font-black text-xl mb-6 group-hover:bg-[#5B3C29] group-hover:text-white transition-all duration-300 shadow-sm bg-white">
        {number}
      </div>
      <h3 className="font-black text-[#5B3C29] text-xl mb-3 tracking-tight uppercase">{title}</h3>
      <p className="flex items-center text-gray-600 mb-2 justify-center text-center max-w-[220px] leading-relaxed">
        {desc}
      </p>
    </div>
  );
}

/**
 * Icono de Grano de Café Premium (Opcional)
 * Estilizado para representar la esencia de los KARIS.
 */
