"use client";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import z from "zod";
import { RegisterSchema } from "../schemas";
import { register } from "../actions/create-account-action";
import { toast } from "sonner"; // Asegúrate de importar esto

export default function RegisterForm() {
  const form = useForm<z.infer<typeof RegisterSchema>>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      name: "",
      dni: "",
      phone: "",
      email: "",
      password: "",
      password_confirmation: "",
    },
  });

  const router = useRouter();

  async function onSubmit(data: z.infer<typeof RegisterSchema>) {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("dni", data.dni);
    formData.append("phone", data.phone);
    formData.append("password", data.password);
    formData.append("password_confirmation", data.password_confirmation);

    try {
      const { errors, success } = await register(formData);
      
      // CASO ERROR
      if (errors.length > 0) {
        // Mostramos el error del backend ("El correo ya existe")
        errors.forEach(err => toast.error(err)); 
        return; // Detenemos aquí, NO redirigimos
      }

      // CASO ÉXITO
      if (success) {
        toast.success(success);
        router.push("/auth/confirm-account");
      }
      
    } catch (error) {
      toast.error("Ocurrió un error inesperado");
    }
  }

  return (
    <form
      id="form-register"
      className="mt-4"
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="form-register-name">
                Nombre completo
              </FieldLabel>
              <Input
                {...field}
                id="form-register-name"
                aria-invalid={fieldState.invalid}
                placeholder="Ingresa tu nombre completo"
                className="border border-secondary/50"
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="dni"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="dni">Número de documento PE</FieldLabel>
              <Input
                {...field}
                id="dni"
                placeholder="Tu DNI"
                className="border border-secondary/50"  
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="phone"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="phone">Celular</FieldLabel>
              <Input
                {...field}
                id="phone"
                placeholder="Ej: 900123456"
                className="border border-secondary/50"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="form-register-email">
                Correo electrónico
              </FieldLabel>
              <Input
                {...field}
                id="form-register-email"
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
              <FieldLabel htmlFor="form-register-password">
                Contraseña
              </FieldLabel>
              <Input
                {...field}
                id="form-register-password"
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
        <Controller
          name="password_confirmation"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="form-register-password_confirmation">
                Repetir Contraseña
              </FieldLabel>
              <Input
                {...field}
                id="form-register-password_confirmation"
                type="password"
                aria-invalid={fieldState.invalid}
                placeholder="Ingresa tu contraseña de nuevo"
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
        form="form-register"
      >
        Crear Cuenta
      </Button>
    </form>
  );
}
