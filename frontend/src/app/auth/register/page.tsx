import RegisterContainer from "@/modules/auth/container/RegisterContainer";

export const metadata = {
  title: "Inkari - Regístrate",
  description:
    "Regístrate en Inkari para crear una cuenta y comenzar a usar nuestros servicios.",
};

export default function RegisterPage() {
  return <RegisterContainer />;
}
