import type { HttpResponse, Page } from "@/types/HttpResponse";
import type { SeriesSummary } from "@/types/PullList";
import { comicsAPI } from "../API";

export const SeriesService = {
  search: async (q: string): Promise<Page<SeriesSummary>> => {
    const response = await comicsAPI.get<HttpResponse<Page<SeriesSummary>>>(
      "/series",
      { params: { q, page: 1, pageSize: 10 } },
    );
    return response.data.data;
  },
};
