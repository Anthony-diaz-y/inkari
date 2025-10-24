"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { HEADER_CONFIG } from "./constants";
import {
  ACTIONS_WRAPPER,
  LOCATION_LABEL,
  LOCATION_LINK,
  LOGIN_BUTTON,
  LOGO_WRAPPER,
  NAV_CONTAINER,
  NAV_INNER,
  NAV_LINK_ITEM,
  NAV_LINKS_LIST,
  NAV_LINKS_WRAPPER,
  REGISTER_BUTTON,
} from "./styles";

export const Header = () => {
  return (
    <nav className={NAV_CONTAINER}>
      <div className={NAV_INNER}>
        {/* Logo + Links */}
        <div className={NAV_LINKS_WRAPPER}>
          <Link href={HEADER_CONFIG.PATHS.HOME} className={LOGO_WRAPPER}>
            <Image
              src={HEADER_CONFIG.LOGO.DEFAULT}
              alt={HEADER_CONFIG.LOGO.ALT}
              width={130}
              height={150}
              priority
            />
          </Link>

          <ul className={NAV_LINKS_LIST}>
            <li>
              <Link href="#" className={NAV_LINK_ITEM}>
                MENÚ
              </Link>
            </li>
            <li>
              <Link href="#" className={NAV_LINK_ITEM}>
                TIENDAS
              </Link>
            </li>
          </ul>
        </div>

        {/* Acciones */}
        <div className={ACTIONS_WRAPPER}>
          <Link href="#" className={LOCATION_LINK}>
            <MapPin size={25} />
            <span className={LOCATION_LABEL}>Encuentra tu tienda</span>
          </Link>

          <button className={LOGIN_BUTTON}>Iniciar sesión</button>

          <button className={REGISTER_BUTTON}>Regístrate</button>
        </div>
      </div>
    </nav>
  );
};
