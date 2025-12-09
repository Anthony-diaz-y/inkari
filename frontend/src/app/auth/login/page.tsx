import LoginContainer from "@/modules/auth/container/LoginContainer";

export const metadata = {
  title: "Inkari - Inicia sesión",
  description:
    "Inicia sesión en Inkari para acceder a tu cuenta y disfrutar de todas las funcionalidades.",
};

export default function LoginPage() {
  return <LoginContainer />;
}
