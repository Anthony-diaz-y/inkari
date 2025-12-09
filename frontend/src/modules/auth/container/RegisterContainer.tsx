import Link from "next/link";
import RegisterForm from "../components/RegisterForm";

export default function RegisterContainer() {
  return (
    <>
      <h1 className="font-black font-poppins text-3xl text-primary text-center">
        Crea tu cuenta en Inkari
      </h1>
      <p className="text-base font-poppins text-center text-secondary">
        Unete para disfrutar de los mejores cafés y promociones exclusivas.
      </p>
      <RegisterForm />

      <nav className="mt-10 flex flex-col space-y-4">
        <Link className="text-center text-gray-500" href={`/auth/login`}>
          ¿Ya tienes cuenta?{" "}
          <span className="text-secondary font-semibold">Iniciar Sesión</span>
        </Link>
      </nav>
    </>
  );
}
