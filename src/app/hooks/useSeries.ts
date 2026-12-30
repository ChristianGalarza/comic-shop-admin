import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { SeriesService } from "@/services/series/series.service";

/** Sin texto no busca. */
export const useSeriesSearch = (q: string) =>
  useQuery({
    queryKey: ["series", "search", q],
    queryFn: () => SeriesService.search(q),
    placeholderData: keepPreviousData,
    enabled: q !== "",
  });
