interface ProductCardProps {
  item: {
    id: string;
    name: string;
    description: string;
    image: string;
  };
}

export default function ProductCard({ item }: ProductCardProps) {
  return (
    <div className="group cursor-pointer">
      <div className="relative mb-3 overflow-hidden rounded-full bg-gradient-to-br from-primary to-accent h-48 w-48 mx-auto flex items-center justify-center shadow-md transition-shadow duration-300 group-hover:shadow-lg">
        <img
          src={item.image || "/placeholder.svg"}
          alt={item.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
      </div>

      <div className="text-center">
        <h3 className="text-base font-semibold text-foreground mb-1 transition-colors duration-200 group-hover:text-secondary">
          {item.name}
        </h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {item.description}
        </p>
      </div>
    </div>
  );
}
