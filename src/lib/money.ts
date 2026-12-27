const formatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

export const formatMoney = (cents: number) => formatter.format(cents / 100);
