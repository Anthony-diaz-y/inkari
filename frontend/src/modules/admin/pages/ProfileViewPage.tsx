"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { Button } from "@/components/ui/button";
import {
  Mail,
  Shield,
  User as UserIcon,
  CreditCard,
  Phone,
  MapPin,
  Calendar,
  Edit2,
  ArrowLeft,
  Coffee,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

export const ProfileViewPage = () => {
  const router = useRouter();
  const { user, loading } = useCurrentUser();

  // Formatear valores
  const formatDni = (dni?: string) => {
    if (!dni || dni.trim() === "") return "No disponible";
    return dni;
  };

  const formatPhone = (phone?: string) => {
    if (!phone || phone.trim() === "") return "No disponible";
    return phone;
  };

  const formatAddress = (address?: string) => {
    if (!address || address.trim() === "") return "No disponible";
    return address;
  };

  const formatBirthday = (birthyear?: number | null) => {
    if (!birthyear) return "No disponible";
    return birthyear.toString();
  };

  const formatRole = (role?: string) => {
    if (!role) return "No asignado";
    const roleMap: Record<string, string> = {
      admin: "Administrador",
      encargado: "Encargado",
      cliente: "Cliente",
    };
    return roleMap[role.toLowerCase()] || role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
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

  const initials = getInitials(user.name);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header con gradiente de cafetería */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 dark:from-amber-950 dark:via-orange-950 dark:to-amber-900 border border-amber-200/50 dark:border-amber-800/50">
        {/* Decoración de fondo */}
        <div className="absolute inset-0 opacity-10">
          <Coffee className="absolute top-10 right-10 w-32 h-32 text-amber-600" />
          <Sparkles className="absolute bottom-10 left-10 w-24 h-24 text-orange-500" />
        </div>

        <div className="relative p-8">
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-2 text-sm text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al Dashboard
          </Link>

          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            {/* Avatar grande */}
            <div className="relative">
              <div className="h-32 w-32 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center font-bold text-4xl shadow-xl ring-4 ring-white dark:ring-amber-950">
                {initials}
              </div>
              <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-green-500 border-4 border-white dark:border-amber-950 shadow-lg flex items-center justify-center">
                <div className="h-3 w-3 rounded-full bg-white"></div>
              </div>
            </div>

            {/* Información principal */}
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-amber-900 dark:text-amber-100 mb-2">
                {user.name}
              </h1>
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 mb-4">
                <Shield className="w-5 h-5" />
                <span className="text-lg font-semibold">{formatRole(user.role)}</span>
              </div>
              <Link href="/admin/perfil/editar">
                <Button className="bg-amber-600 hover:bg-amber-700 text-white shadow-lg">
                  <Edit2 className="w-4 h-4 mr-2" />
                  Editar Perfil
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Información Personal */}
      <div className="bg-card rounded-2xl border border-border shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <UserIcon className="w-6 h-6" />
            Información Personal
          </h2>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Nombre */}
            <div className="group p-5 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border border-amber-200/50 dark:border-amber-800/50 hover:shadow-md transition-all">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300">
                  <UserIcon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 uppercase tracking-wide mb-2">
                    Nombre Completo
                  </p>
                  <p className="text-base font-medium text-foreground break-words">
                    {user.name}
                  </p>
                </div>
              </div>
            </div>

            {/* Email */}
            <div className="group p-5 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 border border-blue-200/50 dark:border-blue-800/50 hover:shadow-md transition-all">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wide mb-2">
                    Email
                  </p>
                  <p className="text-base font-medium text-foreground break-words">
                    {user.email}
                  </p>
                </div>
              </div>
            </div>

            {/* DNI */}
            <div className="group p-5 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 border border-purple-200/50 dark:border-purple-800/50 hover:shadow-md transition-all">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-purple-700 dark:text-purple-300 uppercase tracking-wide mb-2">
                    DNI
                  </p>
                  <p className="text-base font-medium text-foreground">
                    {formatDni(user.dni)}
                  </p>
                </div>
              </div>
            </div>

            {/* Teléfono */}
            <div className="group p-5 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border border-green-200/50 dark:border-green-800/50 hover:shadow-md transition-all">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-green-700 dark:text-green-300 uppercase tracking-wide mb-2">
                    Teléfono
                  </p>
                  <p className="text-base font-medium text-foreground">
                    {formatPhone(user.phone)}
                  </p>
                </div>
              </div>
            </div>

            {/* Rol */}
            <div className="group p-5 rounded-xl bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/30 border border-amber-200/50 dark:border-amber-800/50 hover:shadow-md transition-all">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300">
                  <Shield className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 uppercase tracking-wide mb-2">
                    Rol
                  </p>
                  <p className="text-base font-medium text-foreground capitalize">
                    {formatRole(user.role)}
                  </p>
                </div>
              </div>
            </div>

            {/* Año de Nacimiento */}
            <div className="group p-5 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-950/30 dark:to-violet-950/30 border border-indigo-200/50 dark:border-indigo-800/50 hover:shadow-md transition-all">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300">
                  <Calendar className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 uppercase tracking-wide mb-2">
                    Año de Nacimiento
                  </p>
                  <p className="text-base font-medium text-foreground">
                    {formatBirthday(user.birthyear)}
                  </p>
                </div>
              </div>
            </div>

            {/* Dirección - Ocupa toda la fila */}
            <div className="group p-5 rounded-xl bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/30 dark:to-red-950/30 border border-orange-200/50 dark:border-orange-800/50 hover:shadow-md transition-all md:col-span-2">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-orange-700 dark:text-orange-300 uppercase tracking-wide mb-2">
                    Dirección
                  </p>
                  <p className="text-base font-medium text-foreground break-words">
                    {formatAddress(user.address)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

