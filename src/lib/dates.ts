import type { AdminProduct } from "@/types/Product";

const STORE_TIME_ZONE = "America/Mexico_City";
const DAY_MS = 86_400_000;

const dateTimeFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
});

const calendarDayFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "long",
  timeZone: "UTC",
});

const cutoffFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: STORE_TIME_ZONE,
});

/** El formato de `sv-SE` es `YYYY-MM-DD`. */
const storeDayFormatter = new Intl.DateTimeFormat("sv-SE", {
  timeZone: STORE_TIME_ZONE,
});

export const formatDateTime = (iso: string) =>
  dateTimeFormatter.format(new Date(iso));

/** Día de calendario: `YYYY-MM-DD` o un ISO guardado como medianoche UTC. */
export const formatDay = (iso: string) =>
  calendarDayFormatter.format(new Date(iso));

/** El corte es un instante: se muestra siempre con la hora de la tienda. */
export const formatCutoff = (iso: string) =>
  cutoffFormatter.format(new Date(iso));

/** Suma semanas a un día `YYYY-MM-DD`. */
export const addWeeks = (day: string, weeks: number) =>
  new Date(Date.parse(day) + weeks * 7 * DAY_MS).toISOString().slice(0, 10);

/** Los próximos lunes como `YYYY-MM-DD`; incluye hoy si es lunes. */
export const upcomingMondays = (count: number): string[] => {
  const today = new Date(storeDayFormatter.format(new Date()));
  const daysToMonday = (8 - today.getUTCDay()) % 7;
  const first = new Date(today.getTime() + daysToMonday * DAY_MS)
    .toISOString()
    .slice(0, 10);
  return Array.from({ length: count }, (_, index) => addWeeks(first, index));
};

export type SaleDates = Pick<
  AdminProduct,
  "releaseDate" | "preorderClosesAt" | "arrivedAt"
>;

/** Con corte, sigue en preventa hasta que se recibe; sin él, hasta su lanzamiento. */
export const isPreorder = ({
  releaseDate,
  preorderClosesAt,
  arrivedAt,
}: SaleDates) =>
  arrivedAt === null &&
  (preorderClosesAt !== null ||
    (releaseDate !== null && Date.parse(releaseDate) > Date.now()));
