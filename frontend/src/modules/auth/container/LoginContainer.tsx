"use client";

import Link from "next/link";
import LoginForm from "../components/LoginForm";
import { GoogleOAuthProvider } from "@react-oauth/google";
import GoogleLoginBtn from "../components/GoogleLoginBtn";

export default function LoginContainer() {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  if (!clientId) {
    console.error("Missing NEXT_PUBLIC_GOOGLE_CLIENT_ID");
    return null;
  }

  return (
    // Provider necesario para Google OAuth
    <GoogleOAuthProvider clientId={clientId}>
      <h1 className="font-bold text-4xl text-primary">Bienvenido de nuevo</h1>
      <Link className="text-center text-secondary mt-2" href={`/auth/register`}>
        ¿No tienes cuenta? <span className="font-bold">Registrate</span>
      </Link>
      <LoginForm />

      <div className="my-6 flex items-center before:mt-0.5 before:flex-1 before:border-t before:border-neutral-300 after:mt-0.5 after:flex-1 after:border-t after:border-neutral-300">
        <p className="mx-4 mb-0 text-center font-semibold dark:text-white">
          O
        </p>
      </div>

      <GoogleLoginBtn />

      <nav className="mt-10 flex flex-col space-y-4">
        {/* TODO: RESTABLECER */}
        {/* <Link
          className="text-center text-gray-500"
          href={`/auth/forgot-password`}
        >
          ¿Olvidaste tu contraseña? Restablecer contraseña
        </Link> */}
      </nav>
    </GoogleOAuthProvider>
  );
}

