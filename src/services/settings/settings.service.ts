import type { HttpResponse } from "@/types/HttpResponse";
import type { Settings } from "@/types/Settings";
import { comicsAPI } from "../API";

export const SettingsService = {
  get: async (): Promise<Settings> => {
    const response =
      await comicsAPI.get<HttpResponse<Settings>>("/admin/settings");
    return response.data.data;
  },

  update: async (body: Partial<Settings>): Promise<Settings> => {
    const response = await comicsAPI.patch<HttpResponse<Settings>>(
      "/admin/settings",
      body,
    );
    return response.data.data;
  },
};
