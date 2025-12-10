'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner' 
// 1. Importas el componente de la librería
import VerificationInput from "react-verification-input";
import { confirmAccount } from '../actions/confirm-account-action' 

export default function ConfirmAccountForm() {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()

    const handleComplete = (value: string) => {
        startTransition(async () => {
            const result = await confirmAccount(value, { errors: [], success: '' })

            if (result.errors.length > 0) {
                toast.error(result.errors[0])
                return
            }

            if (result.success) {
                toast.success(result.success)
                router.push('/auth/login')
            }
        })
    }

    return (
        <div className="flex flex-col items-center gap-4 mt-10">
            <h2 className="text-2xl font-bold">Confirma tu cuenta</h2>
            <p className="mb-4">Ingresa el código que te enviamos por correo</p>

            {/* 2. Usas el componente aquí */}
            <VerificationInput
                onComplete={handleComplete}
                length={6}
                placeholder="" // Dejar vacío para que se vea limpio
                classNames={{
                    container: "h-14", // Altura del contenedor
                    character: "bg-white border border-gray-300 rounded-md flex items-center justify-center text-xl font-bold", // Estilo de cada cajita
                    characterInactive: "bg-gray-100", // Estilo cuando no está seleccionada
                    characterSelected: "border-orange-500 ring-2 ring-orange-200", // Estilo al escribir (color café/naranja)
                }}
            />

            {isPending && <p className="text-gray-500">Confirmando...</p>}
        </div>
    )
}