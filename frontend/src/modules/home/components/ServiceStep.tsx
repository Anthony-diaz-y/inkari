const ServiceStep = ({ icon, title, description }: ServiceStepProps) => {
  return (
    <div className="flex flex-col items-center text-center group hover:-translate-y-2 transition-all duration-300">
      <div className="mb-6 flex items-center justify-center w-28 h-28 rounded-3xl bg-gradient-to-br from-coffee-light to-coffee-cream shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300 ring-2 ring-transparent group-hover:ring-accent/30">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-foreground mb-3 capitalize group-hover:text-accent transition-colors duration-300">
        {title}
      </h3>
      <p className="text-muted-foreground max-w-[240px] text-base leading-relaxed">
        {description}
      </p>
    </div>
  );
};

export default ServiceStep;
