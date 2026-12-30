const whatsappUrl = (phone: string, text: string): string => {
  const digits = phone.replace(/\D/g, "");
  // Los teléfonos se guardan a 10 dígitos, sin la lada de México.
  const number = digits.length === 10 ? `52${digits}` : digits;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
};

interface Recipient {
  name: string;
  phone: string;
}

export const arrivedUrl = ({ name, phone }: Recipient, titles: string[]) =>
  whatsappUrl(
    phone,
    `Hola ${name}, tus cómics ya están en la tienda: ${titles.join(", ")}.`,
  );

export const unpaidUrl = (
  { name, phone }: Recipient,
  cutoff: string,
  titles: string[],
) =>
  whatsappUrl(
    phone,
    `Hola ${name}, tienes hasta el ${cutoff} para reservar. Te falta pagar: ${titles.join(", ")}.`,
  );
