//TYPES FOR NAVBAR CONTAINER
export const NAV_CONTAINER =
  "w-full bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50";

export const NAV_INNER =
  "max-w-7xl mx-auto flex items-center justify-between px-6 py-3";

//TYPES FOR NAVBAR LEFT SECTION (LOGO + LINKS)
export const NAV_LINKS_WRAPPER = "flex items-center gap-10";

export const LOGO_WRAPPER = "flex items-center";

export const NAV_LINKS_LIST =
  "flex items-center gap-15 text-sm font-semibold tracking-wide text-gray-800";

export const NAV_LINK_ITEM =
  "font-bold text-[16px] hover:text-[#5E3E2B] transition-colors duration-200";

//TYPES FOR NAVBAR RIGTH SECTION (ACTIONS)
export const ACTIONS_WRAPPER = "flex items-center gap-15 text-sm";

//TYPES FOR LOCATION LINK
export const LOCATION_LINK =
  "flex items-center gap-1 text-gray-700 hover:text-[#5E3E2B] transition-colors duration-200";

export const LOCATION_LABEL = "font-bold text-lg";

//TYPES FOR AUTH BUTTONS
export const LOGIN_BUTTON = `
  px-4 py-1 border border-gray-800 rounded-full font-bold
  hover:text-[#5E3E2B] hover:border-[#5E3E2B] cursor-pointer
  transition-all duration-200
`.trim();

export const REGISTER_BUTTON = `
  px-4 py-1 bg-black text-white rounded-full font-bold
  hover:bg-[#92443A] cursor-pointer transition-all duration-200
`.trim();
