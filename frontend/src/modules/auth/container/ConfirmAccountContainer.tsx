import ConfirmAccountForm from "../components/ConfirmAccountForm";

export default function ConfirmAccountContainer() {
  return (
    <>
      <h1 className="font-bold font-poppins text-4xl text-primary text-center">
        Casi listo... Verifica tu cuenta
      </h1>
      <p className="mt-2 w-90 mx-auto text-base font-poppins text-center text-secondary">
        Hemos enviado un código de 6 digitos a tu correo electrónico. Por favor,
        introduce el código a continuación para activar tu cuenta.
      </p>

      <ConfirmAccountForm />
    </>
  );
}
