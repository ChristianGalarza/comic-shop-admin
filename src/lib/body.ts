/** Los campos que admiten `null` pasan a ser opcionales. */
export type WithoutNulls<T> = {
  [K in keyof T as null extends T[K] ? K : never]?: NonNullable<T[K]>;
} & {
  [K in keyof T as null extends T[K] ? never : K]: T[K];
};

export const omitNulls = <T extends object>(body: T) =>
  Object.fromEntries(
    Object.entries(body).filter(([, value]) => value !== null),
  ) as WithoutNulls<T>;

/**
 * Solo los campos que cambiaron. Evita, por ejemplo, que corregir un precio
 * sobrescriba el stock que una venta acaba de descontar.
 */
export const changedFields = <T extends object>(
  before: T,
  after: T,
): Partial<T> =>
  Object.fromEntries(
    Object.entries(after).filter(
      ([key, value]) => value !== before[key as keyof T],
    ),
  ) as Partial<T>;
