/** Para comparar textos sin distinguir acentos ni mayúsculas. */
export const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
