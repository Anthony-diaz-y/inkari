"use client";

import { confirmAccount } from "../actions/confirm-account-action";
import { startTransition, useActionState, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";

export default function ConfirmAccountForm() {
  const router = useRouter();
  const [isComplete, setIsComplete] = useState(false);
  const [token, setToken] = useState("");

  const confirmAccountWithToken = confirmAccount.bind(null, token);
  const [state, dispatch, isPending] = useActionState(confirmAccountWithToken, {
    errors: [],
    success: "",
  });

  useEffect(() => {
    if (isComplete) {
      startTransition(() => {
        dispatch();
      });
    }
  }, [isComplete]);

  useEffect(() => {
    if (state.errors) {
      state.errors.forEach((err) => {
        toast.error(err);
      });
    }

    if (state.success) {
      toast.success(state.success, {
        onClose: () => {
          router.push("/auth/login");
        },
      });
    }
  }, [state]);

  const handleChange = (token: string) => {
    setIsComplete(false);
    setToken(token);
  };

  const handleComplete = () => {
    setIsComplete(true);
  };
  // className="h-10 w-10 border border-gray-300 shadow rounded-lg placeholder-white text-center"
  return (
    <>
      <div className="flex justify-center gap-5 my-10">
        <InputOTP
          maxLength={6}
          value={token}
          onChange={handleChange}
          onComplete={handleComplete}
        >
          <InputOTPGroup>
            <InputOTPSlot className="border border-primary/80" index={0} />
            <InputOTPSlot className="border border-primary/80" index={1} />
            <InputOTPSlot className="border border-primary/80" index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot className="border border-primary/80" index={3} />
            <InputOTPSlot className="border border-primary/80" index={4} />
            <InputOTPSlot className="border border-primary/80" index={5} />
          </InputOTPGroup>
        </InputOTP>
        {isPending && <div>Cargando...</div>}
      </div>
    </>
  );
}
