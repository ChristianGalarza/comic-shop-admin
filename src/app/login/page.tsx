"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  isAuthApiError,
  isAuthRetryableFetchError,
} from "@supabase/supabase-js";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import Button from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Field, { inputClass } from "@/components/ui/Field";
import { getSupabase } from "@/lib/supabase";
import { LoginFormData, loginSchema } from "@/types/zod/LoginFormData";

const LOGIN_ERRORS: Record<string, string> = {
  invalid_credentials: "Correo o contraseña incorrectos.",
  email_not_confirmed: "Confirma tu correo antes de iniciar sesión.",
  over_request_rate_limit: "Demasiados intentos. Espera unos minutos.",
};

const toLoginError = (error: unknown) => {
  if (isAuthRetryableFetchError(error)) {
    return new Error(
      "No pudimos conectar con Supabase. Revisa tu conexión y que el proyecto esté activo.",
    );
  }
  const known = isAuthApiError(error) && error.code && LOGIN_ERRORS[error.code];
  return new Error(known || "No pudimos iniciar tu sesión. Inténtalo de nuevo.");
};

export default function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // Al entrar, AuthGate detecta la sesión y redirige.
  const signIn = useMutation({
    mutationFn: async (credentials: LoginFormData) => {
      const { error } =
        await getSupabase().auth.signInWithPassword(credentials);
      if (error) throw toLoginError(error);
    },
  });

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-6 mt-12 text-center text-2xl font-bold">
        ZonaCómic Admin
      </h1>
      <form
        noValidate
        className="flex flex-col gap-4 rounded-2xl bg-white p-8 shadow-xl"
        onSubmit={handleSubmit((data) => signIn.mutate(data))}
      >
        <Field id="email" label="Correo" error={errors.email?.message}>
          <input
            id="email"
            type="email"
            autoComplete="username"
            {...register("email")}
            className={inputClass}
          />
        </Field>
        <Field
          id="password"
          label="Contraseña"
          error={errors.password?.message}
        >
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            {...register("password")}
            className={inputClass}
          />
        </Field>
        {signIn.isError && <ErrorMessage error={signIn.error} />}
        <Button
          type="submit"
          label={signIn.isPending ? "Entrando..." : "Iniciar sesión"}
          disabled={signIn.isPending}
        />
      </form>
    </main>
  );
}
