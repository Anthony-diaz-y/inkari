"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { updateUser } from "@/modules/auth/actions/update-user-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldGroup } from "@/components/ui/field";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Coffee,
  Save,
  User as UserIcon,
  Mail,
  CreditCard,
  Phone,
  MapPin,
  Calendar,
  Shield,
  Sparkles,
} from "lucide-react";

export const ProfileEditPage = () => {
  const router = useRouter();
  const { user, loading, refetch } = useCurrentUser();

  // Campos editables
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Resetear valores cuando el usuario se carga
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPassword("");
      setPhone(user.phone || "");
      setAddress(user.address || "");
      setError(null);
    }
  }, [user]);

  const onSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const updateData: {
        name?: string;
        password?: string;
        phone?: string;
        address?: string;
      } = {
        name: name.trim(),
      };

      if (password?.trim()) {
        updateData.password = password;
      }

      if (phone?.trim()) {
        updateData.phone = phone.trim();
      }

      if (address?.trim()) {
        updateData.address = address.trim();
      }

      await updateUser(user!.id, updateData);
      await refetch();
      router.push("/admin/perfil");
    } catch (err: any) {
      setError(err?.message || "Error al guardar los cambios");
      setSaving(false);
    }
  };

  // Formatear fecha de nacimiento (birthyear)
  const formatBirthday = (birthyear?: number | null) => {
    if (!birthyear) return "";
    return birthyear.toString();
  };

  // Formatear DNI
  const formatDni = (dni?: string | null) => {
    return dni || "";
  };

  // Formatear role
  const formatRole = (role?: string) => {
    if (!role) return "No asignado";
    const roleMap: Record<string, string> = {
      admin: "Administrador",
      encargado: "Encargado",
      cliente: "Cliente",
    };
    return roleMap[role.toLowerCase()] || role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto"></div>
          <p className="text-muted-foreground">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <p className="text-destructive">No se pudo cargar el perfil</p>
          <Button onClick={() => router.push("/admin/dashboard")} variant="outline">
            Volver al Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header con gradiente de cafetería */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 dark:from-amber-950 dark:via-orange-950 dark:to-amber-900 border border-amber-200/50 dark:border-amber-800/50">
        {/* Decoración de fondo */}
        <div className="absolute inset-0 opacity-10">
          <Coffee className="absolute top-10 right-10 w-32 h-32 text-amber-600" />
          <Sparkles className="absolute bottom-10 left-10 w-24 h-24 text-orange-500" />
        </div>

        <div className="relative p-8">
          <Link
            href="/admin/perfil"
            className="inline-flex items-center gap-2 text-sm text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a Ver Perfil
          </Link>

          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-white/50 dark:bg-amber-950/50 backdrop-blur-sm">
              <UserIcon className="w-8 h-8 text-amber-700 dark:text-amber-300" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-amber-900 dark:text-amber-100 mb-2">
                Editar Perfil
              </h1>
              <p className="text-amber-700 dark:text-amber-300">
                Actualiza tu información personal
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Formulario */}
      <div className="bg-card rounded-2xl border border-border shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <UserIcon className="w-6 h-6" />
            Información Personal
          </h2>
        </div>

        <div className="p-8">
          <FieldGroup>
            {/* Nombre - Editable */}
            <Field>
              <FieldLabel className="flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-amber-600" />
                Nombre Completo *
              </FieldLabel>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ingresa tu nombre completo"
                disabled={saving}
                className="text-base"
              />
            </Field>

            {/* Email - No editable */}
            <Field>
              <FieldLabel className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-600" />
                Email
              </FieldLabel>
              <Input
                value={user.email || ""}
                disabled
                className="bg-muted/50 text-muted-foreground cursor-not-allowed text-base"
              />
              <p className="text-xs text-muted-foreground mt-1">
                El email no puede ser modificado
              </p>
            </Field>

            {/* Contraseña - Editable */}
            <Field>
              <FieldLabel className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-purple-600" />
                Nueva Contraseña
              </FieldLabel>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Deja vacío para mantener la actual"
                  disabled={saving}
                  className="pr-10 text-base"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  disabled={saving}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Deja vacío si no deseas cambiar la contraseña
              </p>
            </Field>

            {/* DNI - No editable */}
            <Field>
              <FieldLabel className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-purple-600" />
                DNI
              </FieldLabel>
              <Input
                value={formatDni(user.dni)}
                disabled
                className="bg-muted/50 text-muted-foreground cursor-not-allowed text-base"
                placeholder="No disponible"
              />
              <p className="text-xs text-muted-foreground mt-1">
                El DNI no puede ser modificado
              </p>
            </Field>

            {/* Teléfono - Editable */}
            <Field>
              <FieldLabel className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-green-600" />
                Teléfono *
              </FieldLabel>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ingresa tu número de teléfono"
                disabled={saving}
                className="text-base"
              />
            </Field>

            {/* Rol - No editable */}
            <Field>
              <FieldLabel className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-amber-600" />
                Rol
              </FieldLabel>
              <Input
                value={formatRole(user.role)}
                disabled
                className="bg-muted/50 text-muted-foreground cursor-not-allowed text-base"
              />
              <p className="text-xs text-muted-foreground mt-1">
                El rol no puede ser modificado
              </p>
            </Field>

            {/* Fecha de Nacimiento - No editable */}
            <Field>
              <FieldLabel className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600" />
                Año de Nacimiento
              </FieldLabel>
              <Input
                value={formatBirthday(user.birthyear)}
                disabled
                className="bg-muted/50 text-muted-foreground cursor-not-allowed text-base"
                placeholder="No disponible"
              />
              <p className="text-xs text-muted-foreground mt-1">
                El año de nacimiento no puede ser modificado
              </p>
            </Field>

            {/* Dirección - Editable */}
            <Field>
              <FieldLabel className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-600" />
                Dirección *
              </FieldLabel>
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ingresa tu dirección completa"
                disabled={saving}
                className="text-base"
              />
            </Field>
          </FieldGroup>

          {error && (
            <div className="mt-6 rounded-xl bg-destructive/10 border border-destructive/20 p-4">
              <p className="text-sm font-medium text-destructive">{error}</p>
            </div>
          )}

          <div className="flex justify-between items-center gap-4 pt-6 mt-6 border-t">
            <Link href="/admin/perfil">
              <Button variant="outline" disabled={saving} className="min-w-[120px]">
                Cancelar
              </Button>
            </Link>
            <Button
              onClick={onSave}
              disabled={saving || !name.trim()}
              className="bg-amber-600 hover:bg-amber-700 text-white min-w-[160px] shadow-lg"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Guardar Cambios
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

