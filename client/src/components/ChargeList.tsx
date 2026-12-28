import { formatMoney } from "@shared/money";

export type Charge = {
  id: string;
  title: string;
  detail: string;
  amount: number;
  currency: string;
  status: string;
};

function statusLabel(status: string) {
  // Pagamentos antigos do Pro foram gravados como "succeeded".
  if (status === "paid" || status === "succeeded") return "Pago";
  if (status === "failed") return "Não concluído";
  return "Aguardando pagamento";
}

export function ChargeList({
  charges,
  empty,
}: {
  charges: Charge[];
  empty: string;
}) {
  if (charges.length === 0)
    return <p className="py-6 text-muted-foreground">{empty}</p>;
  return (
    <ul className="divide-y border-y">
      {charges.map(charge => (
        <li
          key={charge.id}
          className="flex items-baseline justify-between gap-6 py-4"
        >
          <div>
            <p className="font-semibold">{charge.title}</p>
            <p className="text-sm text-muted-foreground">{charge.detail}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="tabular-nums">
              {formatMoney(charge.amount, charge.currency)}
            </p>
            <p className="text-sm text-muted-foreground">
              {statusLabel(charge.status)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
