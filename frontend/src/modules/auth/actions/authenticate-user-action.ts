"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LoginSchema } from "../schemas";

export async function authenticate(formData: FormData) {
  const loginCredentials = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const auth = LoginSchema.safeParse(loginCredentials);
  if (!auth.success) {
    const errors = auth.error.issues.map((issue) => issue.message);
    return {
      errors,
    };
  }

  const url = `${process.env.API_URL}/auth/login`;
  const req = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      password: auth.data.password,
      email: auth.data.email,
    }),
  });

  const json = await req.json();

  if (!req.ok) {
    const { error } = json;
    return {
      errors: [error],
    };
  }

  // Setear Cookie
  (await cookies()).set({
    name: "INKARI_TOKEN",
    value: json,
    httpOnly: true,
    path: "/",
  });

  return {
    success: true,
    errors: [],
  };
}
