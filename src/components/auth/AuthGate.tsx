"use client";

import type { Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Button from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { getSupabase } from "@/lib/supabase";
import { useSignOut } from "./useSignOut";

/** Solo decide qué pantalla mostrar: quien protege los datos es la API. */
export default function AuthGate({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const isLoginPage = usePathname() === "/login";
  const [session, setSession] = useState<Session | null | undefined>();
  const [setupError, setSetupError] = useState<unknown>(null);
  const userId = useRef<string | undefined>(undefined);

  useEffect(() => {
    try {
      const { data } = getSupabase().auth.onAuthStateChange((_event, next) => {
        const changedUser = userId.current && userId.current !== next?.user.id;
        userId.current = next?.user.id;
        setSession(next);
        if (changedUser) queryClient.clear();
      });
      return () => data.subscription.unsubscribe();
    } catch (error) {
      setSetupError(error);
    }
  }, [queryClient]);

  const isAdmin = session?.user.app_metadata.role === "ADMIN";
  const redirectTo =
    session === null && !isLoginPage
      ? "/login"
      : isAdmin && isLoginPage
        ? "/"
        : null;

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  if (setupError) {
    return (
      <main className="mx-auto max-w-xl p-6">
        <ErrorMessage title="El panel no está configurado" error={setupError} />
      </main>
    );
  }
  if (session === undefined || redirectTo) {
    return <p className="p-6">Cargando...</p>;
  }
  if (session === null) return children;
  if (!isAdmin) return <NoPermission email={session.user.email} />;

  return (
    <>
      <Navbar email={session.user.email} />
      {children}
    </>
  );
}

function NoPermission({ email }: { email: string | undefined }) {
  const signOut = useSignOut();
  return (
    <main className="mx-auto max-w-md p-6 text-center">
      <h1 className="mb-4 mt-12 text-2xl font-bold">Sin permisos</h1>
      <p className="mb-6">
        La cuenta <strong className="break-all">{email}</strong> no es de
        administrador. Si te acaban de dar acceso, sal y vuelve a iniciar
        sesión.
      </p>
      <Button
        label={signOut.isPending ? "Saliendo..." : "Salir"}
        disabled={signOut.isPending}
        onClick={() => signOut.mutate()}
      />
    </main>
  );
}
