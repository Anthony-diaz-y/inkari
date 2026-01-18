"use client";

import { GoogleLogin } from "@react-oauth/google";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { authenticateWithGoogle } from "../actions/authenticate-google-action";

export default function GoogleLoginBtn() {
  const router = useRouter();

  const handleSuccess = async (credentialResponse: any) => {
    if (credentialResponse.credential) {
      try {
        // Enviar token de Google al backend para validación
        const result = await authenticateWithGoogle(credentialResponse.credential);

        if (!result.success) {
          throw new Error(result.error || "Error al iniciar sesión con Google");
        }

        toast.success("Sesión iniciada correctamente");
        router.push("/admin/dashboard");

      } catch (error: any) {
        console.error("Google Login Error:", error);
        toast.error(error.message || "Error al conectar con el servidor");
      }
    }
  };

  const handleError = () => {
    toast.error("Error al iniciar sesión con Google");
  };

  return (
    <div className="w-full flex justify-center mt-4">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        theme="outline"
        size="large"
        text="continue_with"
        shape="pill"
      />
    </div>
  );
}
