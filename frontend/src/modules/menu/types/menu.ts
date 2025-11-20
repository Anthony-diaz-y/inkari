export interface MenuItem {
  id: string;
  name: string;
  description: string;
  image: string;
  category: string;
}

export interface Category {
  id: string;
  label: string;
}

export interface SidebarCategory {
  id: string;
  name: string;
  subcategories: string[];
}
