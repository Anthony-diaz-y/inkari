import MenuGrid from "../components/MenuGrid";
import MenuSidebar from "../components/MenuSidebar";
import { categories, mainCategories, menuItems } from "../data/menu-data";

export default function MenuContainer() {
  return (
    <div className="min-h-screen bg-background flex">
      <MenuSidebar categories={mainCategories} />
      <div className="flex-1 overflow-y-auto">
        <MenuGrid items={menuItems} categories={categories} />
      </div>
    </div>
  );
}
