const LABELS: Record<string, string> = {
  not_started: "Cadastro não iniciado",
  in_progress: "Cadastro em andamento",
  requirements_pending: "Dados em verificação na Stripe",
  charges_enabled: "Pronto para cobrar, saques ainda não liberados",
  payouts_enabled: "Cadastro concluído",
};

export const connectStatusLabel = (status: string) =>
  LABELS[status] ?? LABELS.not_started;
