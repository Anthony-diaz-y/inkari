"use client";

import { useActionState, useEffect } from "react";
import { toast } from "react-toastify";
import { authenticate } from "../actions/authenticate-user-action";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Controller, useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { LoginSchema } from "../schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import z from "zod";

export default function LoginForm() {
  const form = useForm<z.infer<typeof LoginSchema>>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const router = useRouter();

  async function onSubmit(data: z.infer<typeof LoginSchema>) {
    const formData = new FormData();
    formData.append("email", data.email);
    formData.append("password", data.password);

    try {
      const { errors } = await authenticate(formData);
      if (errors.length > 0) {
        toast.error("Error en el correo o contraseña");
        console.log("ERROR:", errors);
        return;
      }
      toast.success("Inicio de sesión exitoso", {
        autoClose: 2000,
        onClose: () => {
          router.push("/admin/dashboard");
        },
      });
    } catch (error) {
      toast.error("Error al iniciar sesión");
      console.log({ error });
    }
  }

  return (
    <form
      id="form-login"
      className="mt-4"
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="form-login-email">
                Correo Electrónico
              </FieldLabel>
              <Input
                {...field}
                id="form-login-email"
                aria-invalid={fieldState.invalid}
                placeholder="Ingresa tu correo electrónico"
                className="border border-secondary/50"
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="form-login-password">Contraseña</FieldLabel>
              <Input
                {...field}
                id="form-login-password"
                type="password"
                aria-invalid={fieldState.invalid}
                placeholder="Ingresa tu contraseña"
                className="border border-secondary/50"
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>
      <Button
        type="submit"
        className="w-full py-6 text-lg font-semibold mt-4"
        form="form-login"
      >
        Iniciar Sesion
      </Button>
    </form>
  );
}
