import axios from "axios";
import { getSupabase } from "@/lib/supabase";

export const comicsAPI = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001",
});

comicsAPI.interceptors.request.use(async (config) => {
  const { data, error } = await getSupabase().auth.getSession();
  if (error || !data.session) {
    throw new Error(
      "No pudimos validar tu sesión. Revisa tu conexión o vuelve a iniciar sesión.",
    );
  }
  config.headers.set("Authorization", `Bearer ${data.session.access_token}`);
  return config;
});
