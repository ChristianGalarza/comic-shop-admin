import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PersonService } from "@/services/persons/person.service";
import type { PersonFormData } from "@/types/zod/PersonFormData";

export const usePersons = () =>
  useQuery({ queryKey: ["persons"], queryFn: PersonService.getAll });

/** Los productos muestran el nombre de sus creadores, así que también se refrescan. */
const useInvalidatePersons = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["persons"] }),
      queryClient.invalidateQueries({ queryKey: ["products"] }),
    ]);
};

export const useSavePerson = () =>
  useMutation({
    mutationFn: ({ id, body }: { id?: number; body: PersonFormData }) =>
      id === undefined
        ? PersonService.create(body)
        : PersonService.update(id, body),
    onSuccess: useInvalidatePersons(),
  });

export const useDeletePerson = () =>
  useMutation({
    mutationFn: PersonService.remove,
    onSuccess: useInvalidatePersons(),
  });
