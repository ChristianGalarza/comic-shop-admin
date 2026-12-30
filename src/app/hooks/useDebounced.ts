import { useEffect, useState } from "react";

const DELAY_MS = 300;

/** Espera a que se deje de escribir para no buscar en cada tecla. */
export const useDebounced = (value: string): string => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), DELAY_MS);
    return () => clearTimeout(timer);
  }, [value]);
  return debounced;
};
