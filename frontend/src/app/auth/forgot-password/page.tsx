import ForgotPasswordContainer from "@/modules/auth/container/ForgotPasswordContainer";

export const metadata = {
  title: "Inkari - Recupera tu contraseña",
  description:
    "Recupera tu contraseña en Inkari para volver a acceder a tu cuenta.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordContainer />;
}
