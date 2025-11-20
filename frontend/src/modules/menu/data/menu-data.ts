import { MenuItem, Category, SidebarCategory } from "../types/menu";

export const menuItems: MenuItem[] = [
  // Bebidas
  {
    id: "1",
    name: "Frappuccinos",
    description: "Bebidas heladas y cremosas",
    image: "/espresso.jpg",
    category: "bebidas",
  },
  {
    id: "2",
    name: "Espresso Caliente",
    description: "Espresso tradicional caliente",
    image: "/espresso.jpg",
    category: "bebidas",
  },
  {
    id: "3",
    name: "Espresso Frío",
    description: "Espresso con hielo",
    image: "/espresso.jpg",
    category: "bebidas",
  },
  {
    id: "4",
    name: "Refreshers",
    description: "Bebidas frescas y energizantes",
    image: "/espresso.jpg",
    category: "bebidas",
  },
  {
    id: "5",
    name: "Otras bebidas calientes",
    description: "Infusiones y bebidas calientes",
    image: "/espresso.jpg",
    category: "bebidas",
  },
  {
    id: "6",
    name: "Otras bebidas frías",
    description: "Bebidas frías variadas",
    image: "/espresso.jpg",
    category: "bebidas",
  },
  // Alimentos
  {
    id: "7",
    name: "Pastries",
    description: "Postres y pastelería fresca",
    image: "/espresso.jpg",
    category: "alimentos",
  },
  {
    id: "8",
    name: "Postres",
    description: "Deliciosos postres",
    image: "/espresso.jpg",
    category: "alimentos",
  },
  {
    id: "9",
    name: "Sandwiches",
    description: "Sándwiches frescos y deliciosos",
    image: "/espresso.jpg",
    category: "alimentos",
  },
  {
    id: "9a",
    name: "Ensaladas",
    description: "Ensaladas frescas y saludables",
    image: "/espresso.jpg",
    category: "alimentos",
  },
  {
    id: "9b",
    name: "Desayunos",
    description: "Opciones de desayuno",
    image: "/espresso.jpg",
    category: "alimentos",
  },
  {
    id: "9c",
    name: "Snacks",
    description: "Snacks y bocadillos",
    image: "/espresso.jpg",
    category: "alimentos",
  },
  // Merch
  {
    id: "10",
    name: "Café en Grano",
    description: "Café premium para casa",
    image: "/espresso.jpg",
    category: "merch",
  },
  {
    id: "11",
    name: "Merch",
    description: "Productos y accesorios",
    image: "/espresso.jpg",
    category: "merch",
  },
];

export const categories: Category[] = [
  { id: "bebidas", label: "BEBIDAS" },
  { id: "alimentos", label: "ALIMENTOS" },
  { id: "merch", label: "MERCH Y CAFÉ EN GRANO" },
];

export const mainCategories: SidebarCategory[] = [
  {
    id: "bebidas",
    name: "BEBIDAS",
    subcategories: [
      "Frappuccinos",
      "Espresso Caliente",
      "Espresso Frío",
      "Refreshers",
      "Otras bebidas calientes",
      "Otras bebidas frías",
    ],
  },
  {
    id: "alimentos",
    name: "ALIMENTOS",
    subcategories: [
      "Pastries",
      "Postres",
      "Sandwiches",
      "Ensaladas",
      "Desayunos",
      "Snacks",
      "Bebidas frías (alimentos)",
    ],
  },
  {
    id: "merch",
    name: "MERCH Y CAFÉ EN GRANO",
    subcategories: ["Café en Grano", "Merch"],
  },
];
