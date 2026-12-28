export function paymentLabel(status: string) {
  if (status === "paid" || status === "succeeded") return "Confirmado";
  if (status === "failed") return "Falhou";
  return "Em processamento";
}
