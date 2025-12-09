import Link from "next/link";
import LoginForm from "../components/LoginForm";

export default function LoginContainer() {
  return (
    <>
      <h1 className="font-bold text-4xl text-primary">Bienvenido de nuevo</h1>
      <Link className="text-center text-secondary mt-2" href={`/auth/register`}>
        ¿No tienes cuenta? <span className="font-bold">Registrate</span>
      </Link>
      <LoginForm />

      <nav className="mt-10 flex flex-col space-y-4">
        {/* TODO: RESTABLECER */}
        {/* <Link
          className="text-center text-gray-500"
          href={`/auth/forgot-password`}
        >
          ¿Olvidaste tu contraseña? Restablecer contraseña
        </Link> */}
      </nav>
    </>
  );
}
