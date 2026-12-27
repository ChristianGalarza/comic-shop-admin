const dateTimeFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
});

const calendarDayFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "long",
  timeZone: "UTC",
});

export const formatDateTime = (iso: string) =>
  dateTimeFormatter.format(new Date(iso));

/** `releaseDate` es un día de calendario guardado como medianoche UTC. */
export const formatReleaseDate = (releaseDate: string) =>
  calendarDayFormatter.format(new Date(releaseDate));

export const isPreorder = (releaseDate: string | null) =>
  Boolean(releaseDate) && new Date(releaseDate as string).getTime() > Date.now();
