//Contenedor principal del header
export const HEADER_CONTAINER =
  "w-full bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50";

//Wrapper interno del header
export const HEADER_INNER = "max-w-7xl mx-auto px-4 py-3"; 

//Fila principal con distribución
export const HEADER_ROW = "flex items-center justify-between gap-10";

//Sección izquierda: logo + navegación
export const HEADER_LEFT = "flex items-center gap-10";

export const LOGO_WRAPPER = "flex items-center";

//Navegación desktop
export const NAV_DESKTOP =
  "hidden md:flex items-center gap-8 text-sm font-semibold tracking-wide text-gray-800";

export const NAV_ITEM =
  "font-bold text-[16px] hover:text-accent transition-colors duration-200";

//Sección derecha: acciones desktop
export const HEADER_RIGHT = "hidden md:flex items-center gap-6 text-sm";

export const LOCATION_LINK =
  "flex items-center gap-1 text-gray-700 hover:text-accent transition-colors duration-200";

export const LOCATION_LABEL = "font-bold text-lg";

export const LOGIN_BUTTON = `
  px-4 py-1 border-2 border-gray-800 rounded-full font-bold
  hover:border-accent transition-all duration-200 cursor-pointer
`.trim();

export const REGISTER_BUTTON = `
  px-4 py-1 bg-black text-white rounded-full font-bold
  hover:bg-accent transition-all duration-200 cursor-pointer
`.trim();

//Mobile menu (Sheet)
export const MOBILE_TRIGGER = "md:hidden rounded-full";

export const SHEET_CONTENT = "bg-white w-[300px]";

export const SHEET_BODY = "flex flex-col gap-6 p-6 mt-8";

export const SHEET_LINK =
  "text-lg font-bold hover:text-accent transition-colors py-2";

export const SHEET_DIVIDER = "border-t border-gray-200 pt-4 mt-2";

export const SHEET_LOCATION_LINK =
  "flex items-center gap-2 text-gray-700 hover:text-accent transition-colors py-2";

export const SHEET_AUTH_BUTTON = `
  w-full border-2 border-gray-800 rounded-full font-bold
  hover:border-accent cursor-pointer
`.trim();

export const SHEET_REGISTER_BUTTON = `
  w-full bg-black text-white rounded-full font-bold
  hover:bg-accent cursor-pointer
`.trim();
