import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Star } from "lucide-react";

const ProductCard = ({
  name,
  price,
  image,
  badge,
  rating = 4.8,
}: ProductCardProps) => {
  return (
    <div className="bg-card rounded-3xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 group">
      <div className="relative mb-4 rounded-2xl overflow-hidden aspect-square ring-2 ring-transparent group-hover:ring-accent/30 transition-all duration-300">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <Badge className="absolute top-3 left-3 bg-gradient-to-br from-yellow-400 to-yellow-500 text-coffee-dark border-0 font-bold flex items-center gap-1 shadow-lg">
          {rating} <Star className="h-3 w-3 fill-white text-white" />
        </Badge>
      </div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-foreground text-lg">{name}</h3>
        <p className="text-lg font-bold text-foreground">{price}</p>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Badge
            variant="outline"
            className="border-accent text-accent bg-transparent hover:bg-accent hover:text-white transition-all duration-300 cursor-pointer"
          >
            Hot
          </Badge>
          <Badge
            variant="outline"
            className="border-accent text-accent bg-transparent hover:bg-accent hover:text-white transition-all duration-300 cursor-pointer"
          >
            Cold
          </Badge>
        </div>
        <Button
          size="icon"
          className="rounded-full bg-accent hover:bg-accent/90 text-white h-10 w-10 shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 cursor-pointer"
        >
          <ShoppingCart className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
};

export default ProductCard;
