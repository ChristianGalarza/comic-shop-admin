import { isAxiosError } from "axios";

const FALLBACK = "Ocurrió un error inesperado. Inténtalo de nuevo.";

const readApiMessage = (data: unknown): string | null => {
  if (typeof data !== "object" || data === null || !("message" in data)) {
    return null;
  }
  const { message } = data;
  if (Array.isArray(message)) return message.join(". ");
  return typeof message === "string" ? message : null;
};

export const getErrorMessage = (error: unknown): string => {
  if (!isAxiosError(error)) {
    return error instanceof Error ? error.message : FALLBACK;
  }
  if (!error.response) {
    return "No pudimos conectar con la API. Revisa que esté encendida e inténtalo de nuevo.";
  }
  const { status, data } = error.response;
  const message =
    readApiMessage(data) ?? `La API respondió con un error (${status}).`;
  return status === 401
    ? `${message.replace(/\.$/, "")}. Sal y vuelve a iniciar sesión.`
    : message;
};
