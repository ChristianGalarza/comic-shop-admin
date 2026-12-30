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

const shortDayFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const cutoffDayFormatter = new Intl.DateTimeFormat("es-MX", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: STORE_TIME_ZONE,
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

/** La fecha límite es un instante: se muestra siempre con la hora de la tienda. */
export const formatCutoff = (iso: string) =>
  cutoffFormatter.format(new Date(iso));

/** Hoy en la tienda, `YYYY-MM-DD`; los días en este formato se comparan como texto. */
export const storeToday = () => storeDayFormatter.format(new Date());

/** Sin año, para listas de fechas cercanas. */
export const formatShortDay = (iso: string) =>
  shortDayFormatter.format(new Date(iso));

/** Solo el día de la fecha límite: siempre cierra a las 11:59 p.m. */
export const formatCutoffDay = (iso: string) =>
  cutoffDayFormatter.format(new Date(iso));

/** Suma días a un día `YYYY-MM-DD`. */
export const addDays = (day: string, days: number) =>
  new Date(Date.parse(day) + days * DAY_MS).toISOString().slice(0, 10);

/** El día mismo si es lunes. */
export const nextMonday = (day: string) =>
  addDays(day, (8 - new Date(day).getUTCDay()) % 7);

/** Lunes entre dos días `YYYY-MM-DD`, incluidos: los días en que cierra Lunar. */
export const mondaysBetween = (from: string, to: string): string[] => {
  if (!from || !to) return [];
  const first = nextMonday(from);
  const weeks = Math.floor((Date.parse(to) - Date.parse(first)) / (7 * DAY_MS));
  return Array.from({ length: Math.max(0, weeks + 1) }, (_, week) =>
    addDays(first, week * 7),
  );
};

export type SaleDates = Pick<
  AdminProduct,
  "releaseDate" | "preorderClosesAt" | "arrivedAt"
>;

/** Con fecha límite, sigue en preventa hasta que se recibe; sin él, hasta su lanzamiento. */
export const isPreorder = ({
  releaseDate,
  preorderClosesAt,
  arrivedAt,
}: SaleDates) =>
  arrivedAt === null &&
  (preorderClosesAt !== null ||
    (releaseDate !== null && Date.parse(releaseDate) > Date.now()));
