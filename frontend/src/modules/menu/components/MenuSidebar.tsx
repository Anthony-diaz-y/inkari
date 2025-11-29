interface SubCategory {
  id: string;
  name: string;
  subcategories: string[];
}

interface MenuSidebarProps {
  categories: SubCategory[];
}

export default function MenuSidebar({ categories }: MenuSidebarProps) {
  return (
    <aside className="w-64 bg-sidebar border-r border-border min-h-screen sticky top-0">
      <div className="p-6">
        <h2 className="text-xl font-bold text-sidebar-foreground mb-8">
          Todos los productos
        </h2>

        <div className="space-y-6">
          {categories.map((category) => (
            <div key={category.id} className="space-y-2">
              <div className="px-4 py-3 rounded-md text-sm font-semibold text-sidebar-foreground bg-muted/30">
                {category.name}
              </div>
              <div className="space-y-2 pl-4 border-l-2 border-secondary">
                {category.subcategories.map((sub) => (
                  <div
                    key={sub}
                    className="px-4 py-2 rounded-md text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-muted/20 transition-all duration-200 cursor-pointer"
                  >
                    {sub}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
