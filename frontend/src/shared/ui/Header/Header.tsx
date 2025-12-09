"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { Search, Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { HEADER_CONFIG } from "./constants";
import {
  HEADER_CONTAINER,
  HEADER_INNER,
  HEADER_LEFT,
  HEADER_RIGHT,
  HEADER_ROW,
  LOCATION_LABEL,
  LOCATION_LINK,
  LOGIN_BUTTON,
  LOGO_WRAPPER,
  MOBILE_TRIGGER,
  NAV_DESKTOP,
  NAV_ITEM,
  REGISTER_BUTTON,
  SHEET_AUTH_BUTTON,
  SHEET_BODY,
  SHEET_CONTENT,
  SHEET_DIVIDER,
  SHEET_LINK,
  SHEET_LOCATION_LINK,
  SHEET_REGISTER_BUTTON,
} from "./styles";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { User } from "@/modules/auth/schemas";
import { verifySession } from "@/modules/auth/dal/dal";

const Header = () => {
  const router = useRouter();
  return (
    <header className={HEADER_CONTAINER}>
      <div className={HEADER_INNER}>
        <div className={HEADER_ROW}>
          {/* Logo + Desktop Links */}
          <div className={HEADER_LEFT}>
            <Link href={HEADER_CONFIG.PATHS.HOME} className={LOGO_WRAPPER}>
              <Image
                src={HEADER_CONFIG.LOGO.DEFAULT}
                alt={HEADER_CONFIG.LOGO.ALT}
                width={130}
                height={150}
                priority
              />
            </Link>

            {/* Desktop Navigation */}
            <nav className={NAV_DESKTOP}>
              <Link href="/menu" className={NAV_ITEM}>
                MENÚ
              </Link>
              <Link href="/store" className={NAV_ITEM}>
                TIENDAS
              </Link>
            </nav>
          </div>

          {/* Desktop Actions */}
          <div className={HEADER_RIGHT}>
            <a href="/store/map" className={LOCATION_LINK}>
              <Search className="h-5 w-5" />
              <span className={LOCATION_LABEL}>Encuentra tu tienda</span>
            </a>
            <Button
              variant="outline"
              className={LOGIN_BUTTON}
              onClick={() => router.push(HEADER_CONFIG.PATHS.ADMIN)}
            >
              Iniciar sesión
            </Button>
            <Button className={REGISTER_BUTTON}>Regístrate</Button>
          </div>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button size="icon" variant="ghost" className={MOBILE_TRIGGER}>
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className={SHEET_CONTENT}>
              {/* Título oculto para accesibilidad */}
              <VisuallyHidden>
                <SheetTitle>Menú móvil</SheetTitle>
              </VisuallyHidden>

              <div className={SHEET_BODY}>
                <Link href="/menu" className={SHEET_LINK}>
                  MENÚ
                </Link>
                <Link href="/store" className={SHEET_LINK}>
                  TIENDAS
                </Link>
                <div className={SHEET_DIVIDER}>
                  <Link href="/store/map" className={SHEET_LOCATION_LINK}>
                    <Search className="h-5 w-5" />
                    <span className="font-bold">Encuentra tu tienda</span>
                  </Link>
                </div>
                <div className="flex flex-col gap-3 mt-4">
                  <Link href="/admin">
                    <Button variant="outline" className={SHEET_AUTH_BUTTON}>
                      Iniciar sesión
                    </Button>
                  </Link>
                  <Button className={SHEET_REGISTER_BUTTON}>Regístrate</Button>
                </div>
                {/* <div>{user?.name}</div> */}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
