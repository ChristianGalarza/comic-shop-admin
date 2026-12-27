import type { HttpResponse } from "@/types/HttpResponse";
import type { Person } from "@/types/Person";
import type { PersonFormData } from "@/types/zod/PersonFormData";
import { comicsAPI } from "../API";

export const PersonService = {
  getAll: async (): Promise<Person[]> => {
    const response =
      await comicsAPI.get<HttpResponse<Person[]>>("/admin/persons");
    return response.data.data;
  },

  create: async (body: PersonFormData): Promise<void> => {
    await comicsAPI.post("/admin/persons", body);
  },

  update: async (id: number, body: PersonFormData): Promise<void> => {
    await comicsAPI.patch(`/admin/persons/${id}`, body);
  },

  remove: async (id: number): Promise<void> => {
    await comicsAPI.delete(`/admin/persons/${id}`);
  },
};
