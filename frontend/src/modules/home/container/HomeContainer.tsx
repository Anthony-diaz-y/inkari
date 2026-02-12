import { Coffee, CupSoda, Truck } from "lucide-react";
import Footer from "../components/Footer";
import { HeroSection } from "../components/HeroSection";
import PopularProductsSection from "../components/PopularProducts";
import ServiceStep from "../components/ServiceStep";

export const HomeContainer = () => {
  return (
    <div className="min-h-screen bg-white">
      <h1 className="sr-only">Inkari - Cafetería de Especialidad en Lima</h1>
      {/* Hero Section */}
      <HeroSection />

      {/* Popular Products Section */}
      <PopularProductsSection />

      {/* How to Use Delivery Service */}
      <section
        id="delivery"
        className="bg-lineal-to-br from-white to-coffee-light/30 py-20"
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
      <section id="about" className="bg-about py-16 mb-30">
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
              <p className="text-muted-foreground mb-8 leading-relaxed text-[17px]">
                Inkari es más que una cafetería: es un homenaje a nuestras
                raíces. Nacida en el corazón del Valle Sagrado, fusionamos el
                arte del café con la riqueza cultural de las civilizaciones
                prehispánicas. Cada bebida que servimos honra el legado de
                nuestros antepasados, con ingredientes seleccionados y una
                experiencia que conecta tradición y modernidad.
              </p>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};
