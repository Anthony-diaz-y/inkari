"use server";

import { TokenSchema } from "../schemas";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function confirmAccount(
  token: string,
  prevState: ActionStateType
) {
  console.log("desde confirm action");
  console.log(token);

  const confirmToken = TokenSchema.safeParse(token);
  if (!confirmToken.success) {
    return {
      errors: confirmToken.error.issues.map((issue) => issue.message),
      success: "",
    };
  }

  const url = `${process.env.API_URL}/auth/confirm-account`;
  const req = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      token: confirmToken.data,
    }),
  });

  const json = await req.json();

  if (!req.ok) {
    const error = json.message || "Hubo un error al confirmar la cuenta.";

    return {
      errors: [error],
      success: "",
    };
  }

  const success =
    json.message ||
    "Cuenta confirmada correctamente. Ya puedes iniciar sesión.";

  return {
    errors: [],
    success,
  };
}
