import { PageHeading, SiteLayout } from "@/components/SiteLayout";

type InfoPageProps = {
  title: string;
  intro: string;
  sections: { heading: string; body: string }[];
};

function InfoPage({ title, intro, sections }: InfoPageProps) {
  return (
    <SiteLayout title={title}>
      <PageHeading title={title}>{intro}</PageHeading>
      <div className="mt-12 max-w-2xl space-y-10">
        {sections.map(({ heading, body }) => (
          <section key={heading}>
            <h2 className="text-xl">{heading}</h2>
            <p className="mt-3 leading-relaxed">{body}</p>
          </section>
        ))}
      </div>
    </SiteLayout>
  );
}

export function Terms() {
  return (
    <InfoPage
      title="Termos de uso"
      intro="Regras gerais desta primeira versão. O texto ainda vai passar por revisão jurídica antes da abertura das vendas."
      sections={[
        {
          heading: "O que a Vendedora oferece",
          body: "A plataforma está preparando sua primeira oferta de produtos digitais. As compras abrem quando a entrega dos cursos estiver pronta.",
        },
        {
          heading: "Sua conta",
          body: "Você é responsável pelos seus dados de acesso. Use a plataforma de forma lícita, sem explorar falhas nem enviar conteúdo malicioso.",
        },
        {
          heading: "O que ainda vai mudar",
          body: "Antes das vendas, estes termos vão incluir regras para vendedores e compradores, comissões, cancelamentos e moderação.",
        },
      ]}
    />
  );
}

export function Privacy() {
  return (
    <InfoPage
      title="Privacidade"
      intro="Quais dados coletamos nesta versão e para que servem."
      sections={[
        {
          heading: "Dados coletados",
          body: "O login pode fornecer nome, e-mail e identificador da conta. O formulário de criadores pede nome, e-mail e tipo de material.",
        },
        {
          heading: "Como usamos",
          body: "Para autenticar você, avisar criadores sobre a abertura, responder a solicitações e manter o histórico de pagamentos do plano Pro. O pagamento é processado pela Stripe, e não guardamos dados de cartão.",
        },
        {
          heading: "O que ainda vai mudar",
          body: "Antes da abertura das vendas, esta página vai informar prazo de retenção, direitos do titular e canal de atendimento.",
        },
      ]}
    />
  );
}

export function Refund() {
  return (
    <InfoPage
      title="Reembolso"
      intro="Os cursos ainda não estão à venda. Hoje só o plano Pro pode ser pago."
      sections={[
        {
          heading: "Plano Pro",
          body: "É um pagamento único por período, sem renovação automática. Em caso de dúvida sobre uma cobrança, guarde o comprovante enviado pela Stripe. O canal de atendimento será informado nesta página.",
        },
        {
          heading: "Cursos",
          body: "Quando as vendas abrirem, cada oferta vai mostrar as regras de cancelamento e reembolso antes do pagamento.",
        },
      ]}
    />
  );
}

export function Help() {
  return (
    <InfoPage
      title="Ajuda"
      intro="O que já funciona e o que ainda está em construção."
      sections={[
        {
          heading: "Quando vou poder comprar um curso?",
          body: "Quando os cursos reais e a área do aluno estiverem prontos. Ainda não há data.",
        },
        {
          heading: "Como publico meu curso?",
          body: "A publicação ainda não abriu. Preencha o formulário em Quero vender para receber o aviso.",
        },
        {
          heading: "O que é o plano Pro?",
          body: "É o plano para criadores, pago uma vez por 30 ou 365 dias, com cartão ou Pix. A página do plano separa o que já funciona do que está em desenvolvimento.",
        },
        {
          heading: "Paguei com Pix e o painel não abriu. E agora?",
          body: "A confirmação costuma levar alguns minutos. Confira a situação em Pagamentos, no seu painel.",
        },
      ]}
    />
  );
}
