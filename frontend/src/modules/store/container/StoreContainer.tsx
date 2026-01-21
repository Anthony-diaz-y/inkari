import { StoreCard } from "@/modules/store/components/StoreCard";
import { stores } from "../adapters/StoreData";



export const StoreContainer = () => {
  return (
    <div className="bg-[#F9F5F1]">
      <section className=" max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold mb-3">
            Encuentra tu <span className="text-accent">Café Inkari</span> más cercano
          </h2>
          <p className="text-lg max-w-3xl mx-auto md:text-2xl ">
            Cada una de nuestras tiendas te ofrece una experiencia auténtica: <br />
            café peruano, ambiente acogedor y atención personalizada.
          </p>
        </div>

        <div className="space-y-10">
          {stores.map((store, index) => (
            <StoreCard
              key={index}
              name={store.name}
              address={store.address}
              schedule={store.schedule}
              image={store.image}
              mapUrl={store.mapUrl}
            />
          ))}
        </div>
      </section>
    </div>
  );
};


