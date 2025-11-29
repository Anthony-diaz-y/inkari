import { Button } from "@/components/ui/button";
import { Coffee, CupSoda, Star, Truck } from "lucide-react";
import ProductCard from "../components/ProductCard";
import ServiceStep from "../components/ServiceStep";
import { Badge } from "@/components/ui/badge";

export const HomeContainer = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-about relative overflow-hidden">
        <div className="container mx-auto px-6 py-12 md:py-20">
          <div className="grid md:grid-cols-2 gap-12 items-center relative">
            {/* Texto principal */}
            <div className="relative z-10 text-center md:text-left">
              <h1 className="text-3xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
                Disfruta tu <span className="text-accent">café</span>
                <br />
                antes de comenzar el día
              </h1>
              <p className="text-muted-foreground mb-8 text-base md:text-lg text-justify max-w-xl mx-auto md:mx-0">
                Eleva tu energía, mejora tu ánimo y conecta con tus raíces cada
                mañana con una taza de café Inkari.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <Button className="w-full sm:w-auto bg-coffee-dark hover:bg-coffee-dark/90 text-coffee-cream h-13 px-8 text-base rounded-full shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer">
                  Ordenar ahora
                </Button>
                <Button
                  variant="outline"
                  className="w-full sm:w-auto border-2 border-accent text-accent hover:bg-accent/10 h-13 px-8 text-base rounded-full transition-all duration-300 cursor-pointer"
                >
                  Ver menú
                </Button>
              </div>
            </div>

            {/* Imagen decorativa */}
            <div className="relative flex items-center justify-center z-10">
              <div className="relative w-[420px] h-[420px] group">
                <div className="absolute inset-0 bg-accent/20 rounded-full blur-3xl opacity-50 group-hover:opacity-70 transition-opacity duration-500" />
                <img
                  src="/hero-coffee.jpg"
                  alt="Taza de café con arte latte"
                  className="relative w-full h-full object-cover rounded-full shadow-2xl ring-8 ring-white/50 group-hover:scale-105 transition-transform duration-500"
                />
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white text-foreground border-0 px-8 py-3 shadow-xl text-lg font-bold rounded-full hover:scale-110 transition-transform duration-300">
                  Cappuccino
                </Badge>
                <Badge className="absolute top-1/4 -right-6 bg-gradient-to-br from-yellow-400 to-yellow-500 text-coffee-dark border-0 px-5 py-3 shadow-xl font-bold flex items-center gap-2 rounded-full hover:scale-110 transition-transform duration-300">
                  4.8 <Star className="h-5 w-5 fill-white text-white" />
                </Badge>
                <Badge className="absolute bottom-16 -left-6 bg-gradient-to-br from-accent to-orange-600 text-white border-0 px-8 py-3 shadow-xl text-xl font-bold rounded-full hover:scale-110 transition-transform duration-300">
                  18K
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Products Section */}
      <section id="menu" className="bg-white py-16 relative">
        <div className="container mx-auto px-6 relative z-10">
          <div className="mb-10 text-center">
            <h2 className="text-4xl font-bold text-foreground mb-2">
              Popular{" "}
              <span className="text-accent relative inline-block">
                Ahora
                <span className="absolute -bottom-2 left-0 w-full h-1.5 bg-accent rounded-full"></span>
              </span>
            </h2>
            <p className="text-muted-foreground mt-3 text-lg">
              Las selecciones favoritas de nuestros clientes
            </p>
          </div>
          <div className="bg-gradient-to-br from-[#F9D9AA] to-[#F5C985] rounded-3xl p-8 md:p-12 shadow-2xl hover:shadow-3xl transition-shadow duration-300">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <ProductCard
                name="Vanilla Latte"
                price={21}
                image="/vanilla-latte.jpg"
              />
              <ProductCard name="Espresso" price={12} image="/espresso.jpg" />
              <ProductCard
                name="Hazelnut Latte"
                price={23}
                image="/hazelnut-latte.jpg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How to Use Delivery Service */}
      <section
        id="delivery"
        className="bg-gradient-to-br from-white to-coffee-light/30 py-20"
      >
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-foreground mb-4">
            Cómo usar nuestro servicio de delivery
          </h2>
          <p className="text-center text-muted-foreground text-lg mb-12">
            Pasos simples para disfrutar tu café perfecto
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <ServiceStep
              icon={<Coffee className="h-12 w-12 text-coffee-dark" />}
              title="Elige tu café"
              description="Tenemos más de 20 variedades para ti"
            />
            <ServiceStep
              icon={<Truck className="h-12 w-12 text-coffee-dark" />}
              title="Lo llevamos a tu puerta"
              description="Selecciona tu opción de entrega"
            />
            <ServiceStep
              icon={<CupSoda className="h-12 w-12 text-coffee-dark" />}
              title="Disfruta tu momento"
              description="Relájate y saborea el día"
            />
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="bg-about py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <img
                src="/about-coffee.jpg"
                alt="About our coffee"
                className="w-full h-[650px] rounded-2xl shadow-2xl"
              />
            </div>
            <div className="flex flex-col items-center text-center px-6 py-12 max-w-2xl mx-auto">
              <h2 className="text-4xl font-bold text-foreground mb-6">
                Sobre Inkari
              </h2>
              <h3 className="text-2xl font-semibold text-foreground mb-4 leading-snug">
                Café con historia, sabor con legado.
                <br />
                Inspirado en las culturas originarias del Perú.
              </h3>
              <p className="text-muted-foreground mb-8 leading-relaxed text-base">
                Inkari es más que una cafetería: es un homenaje a nuestras
                raíces. Nacida en el corazón del Valle Sagrado, fusionamos el
                arte del café con la riqueza cultural de las civilizaciones
                prehispánicas. Cada bebida que servimos honra el legado de
                nuestros antepasados, con ingredientes seleccionados y una
                experiencia que conecta tradición y modernidad.
              </p>
              <Button className="bg-coffee-dark hover:bg-coffee-dark/90 text-coffee-cream h-13 px-8 rounded-full cursor-pointer text-base">
                Descubre Inkari
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
