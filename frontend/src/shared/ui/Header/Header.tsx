"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";

export const Header = () => {
  return (
    <nav className="w-full bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3">
        {/* Logo + Links */}
        <div className="flex items-center gap-10">
          <Link href="/" className="flex items-center">
            <Image
              src="/logo-inkari.png"
              alt="Inkari Logo"
              width={130}
              height={150}
              priority
            />
          </Link>

          <ul className="flex items-center gap-15 text-sm font-semibold tracking-wide text-gray-800">
            <li>
              <Link
                href="#"
                className="font-bold text-lg hover:text-[#5E3E2B] transition-colors duration-200"
              >
                MENÚ
              </Link>
            </li>
            <li>
              <Link
                href="#"
                className="font-bold text-lg hover:text-[#5E3E2B] transition-colors duration-200"
              >
                TIENDAS
              </Link>
            </li>
          </ul>
        </div>

        {/* Acciones */}
        <div className="flex items-center gap-15 text-sm">
          <Link
            href="#"
            className="flex items-center gap-1 text-gray-700 hover:text-[#5E3E2B] transition-colors duration-200"
          >
            <MapPin size={25} />
            <span className="font-bold text-lg">Encuentra tu tienda</span>
          </Link>

          <button
            className="px-4 py-1 border border-gray-800 rounded-full font-bold
             hover:text-[#5E3E2B] hover:border-[#5E3E2B] cursor-pointer
             transition-all duration-200"
          >
            Iniciar sesión
          </button>

          <button className="px-4 py-1 bg-black text-white rounded-full font-bold hover:bg-[#92443A] cursor-pointer transition-all duration-200">
            Regístrate
          </button>
        </div>
      </div>
    </nav>
  );
};
