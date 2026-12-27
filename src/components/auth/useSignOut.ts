import { useMutation } from "@tanstack/react-query";
import { getSupabase } from "@/lib/supabase";

/** Con alcance `local`, Supabase borra la sesión de este navegador aunque no haya conexión. */
export const useSignOut = () =>
  useMutation({
    mutationFn: () => getSupabase().auth.signOut({ scope: "local" }),
  });
