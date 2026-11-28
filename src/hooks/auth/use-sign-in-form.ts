"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { useAuth } from "@/hooks/auth/use-auth";
import { safeNextPath } from "@/lib/auth/redirect";
import { signInSchema, type SignInFormValues } from "@/lib/auth/sign-in-schema";
import {
  reportUnexpectedError,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";

function getValidationMessages(
  errors: FieldErrors<SignInFormValues>,
): string[] {
  return [errors.email?.message, errors.password?.message].filter(
    (message): message is string => Boolean(message),
  );
}

export function useSignInForm(next?: string) {
  const router = useRouter();
  const { status, signIn } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (status === "authenticated") {
      router.replace(safeNextPath(next));
    }
  }, [status, next, router]);

  const onSubmit = handleSubmit(
    async (values) => {
      try {
        await signIn(values);
      } catch (error) {
        reportUnexpectedError(error);
      }
    },
    (validationErrors) => {
      showGlobalValidationAlert(getValidationMessages(validationErrors));
    },
  );

  return {
    register,
    errors,
    isSubmitting,
    isCheckingSession: status === "loading",
    onSubmit,
  };
}
