interface ProductCardProps {
  name: string;
  price: number;
  image: string;
  badge?: string;
  rating?: number;
}

interface ServiceStepProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}