"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Menu, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User } from "../../../modules/auth/schemas/index";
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
import { logoutUser } from "@/modules/auth/actions/logout-user-action";

interface Props {
  user: User | undefined;
}

const Header = ({ user }: Props) => {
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
                width={80}
                height={90}
                priority
              />
            </Link>

            {/* Desktop Navigation */}
            <nav className={NAV_DESKTOP}>
              <Link href="/ecommerce/menu" className={NAV_ITEM}>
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
            <div>
              {user ? (
                <div className="flex gap-3 items-center">
                  <span className={NAV_ITEM}>Hola, {user.name}</span>
                  <Button
                    variant="outline"
                    className={LOGIN_BUTTON}
                    onClick={() => logoutUser()}
                  >
                    Cerrar sesión
                  </Button>
                </div>
              ) : (
                <div className="flex gap-3 items-center">
                  <Button
                    variant="outline"
                    className={LOGIN_BUTTON}
                    onClick={() => router.push(HEADER_CONFIG.PATHS.LOGIN)}
                  >
                    Iniciar sesión
                  </Button>
                  <Button
                    className={REGISTER_BUTTON}
                    onClick={() => router.push(HEADER_CONFIG.PATHS.REGISTER)}
                  >
                    Regístrate
                  </Button>
                </div>
              )}
            </div>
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
                <Link href="/ecommerce/menu" className={SHEET_LINK}>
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

                {user ? (
                  <div className="flex flex-col gap-3 mt-4 justify-center">
                    <span className={`${NAV_ITEM} text-center`}>
                      Hola, {user.name}
                    </span>
                    <Button
                      variant="outline"
                      className={LOGIN_BUTTON}
                      onClick={() => logoutUser()}
                    >
                      Cerrar sesión
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 mt-4">
                    <Link href="/auth/login">
                      <Button variant="outline" className={SHEET_AUTH_BUTTON}>
                        Iniciar sesión
                      </Button>
                    </Link>
                    <Button className={SHEET_REGISTER_BUTTON}>
                      Regístrate
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
