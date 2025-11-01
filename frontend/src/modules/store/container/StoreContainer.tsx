import { StoreCard } from "@/modules/store/components/StoreCard";
import { stores } from "../adapters/StoreData";



export const StoreContainer = () => {
  return (
    <section className="max-w-5xl mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold mb-3">
          Encuentra tu <span className="text-accent">Café Inkari</span> más cercano
        </h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Cada una de nuestras tiendas te ofrece una experiencia auténtica:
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
            image={`https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=80`}

            mapUrl={store.mapUrl}
          />
        ))}
      </div>
    </section>
  );
};

export default StoreContainer;
