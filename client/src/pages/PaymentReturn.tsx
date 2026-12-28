export default function PaymentReturn() {
  const params = new URLSearchParams(window.location.search);
  const status = params.get("status");
  const cancelled = status === "cancelled";
  const productReturn = status === "product-return";
  return (
    <div className="site-shell">
      <main className="access-page payment-return-page">
        <div className="access-card">
          <div className="access-lock">{cancelled ? "×" : "✓"}</div>
          <span className="section-kicker">
            {cancelled
              ? "Checkout cancelado"
              : productReturn
                ? "Confirmação de compra"
                : "Confirmação pendente"}
          </span>
          <h1>
            {cancelled
              ? "Tudo bem, nada foi cobrado."
              : productReturn
                ? "Estamos confirmando seu pagamento."
                : "Estamos confirmando sua assinatura."}
          </h1>
          <p>
            {cancelled
              ? "Você pode voltar à página anterior quando quiser e iniciar outro checkout."
              : productReturn
                ? "O retorno do navegador não confirma pagamento. O pedido só muda para pago depois que o webhook assinado da Stripe confirmar cartão ou Pix."
                : "A Stripe enviou o retorno do checkout. O acesso Pro só será liberado quando o webhook verificado salvar a confirmação na sua conta."}
          </p>
          <div className="access-actions">
            <a
              href={
                productReturn
                  ? "/financeiro"
                  : cancelled
                    ? "/premium"
                    : "/painel"
              }
              className="text-link"
            >
              {productReturn
                ? "Abrir painel financeiro"
                : cancelled
                  ? "Voltar aos planos"
                  : "Ir para o painel"}{" "}
              <span>→</span>
            </a>
            <a href="/pagamentos" className="text-link">
              Ver pagamentos <span>→</span>
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
