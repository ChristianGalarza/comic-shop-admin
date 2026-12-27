import type { Person } from "@/types/Person";

/** Incluye al ya asignado aunque hoy no tenga ese rol, para no mostrarlo vacío. */
export const personOptions = (
  persons: Person[] | undefined,
  role: "isWriter" | "isDrawer",
  selectedId: number | null,
) =>
  (persons ?? []).filter((person) => person[role] || person.id === selectedId);
