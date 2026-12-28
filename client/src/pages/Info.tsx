import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { Header, SiteFooter } from "@/components/SiteLayout";

type InfoKind = "terms" | "privacy" | "refund" | "help";

const infoContent: Record<
  InfoKind,
  {
    kicker: string;
    title: string;
    intro: string;
    sections: Array<{ heading: string; body: string }>;
  }
> = {
  terms: {
    kicker: "Transparência primeiro",
    title: "Termos de uso.",
    intro:
      "Esta página apresenta as regras gerais do MVP Vendedora. Ela não substitui uma revisão jurídica antes da abertura comercial da plataforma.",
    sections: [
      {
        heading: "O que a Vendedora oferece",
        body: "A Vendedora está preparando sua primeira oferta de produtos digitais. A compra será liberada quando a entrega privada e a operação comercial estiverem prontas.",
      },
      {
        heading: "Conta e uso responsável",
        body: "Ao entrar, você deve manter seus dados de acesso sob sua responsabilidade e usar a plataforma de forma lícita, respeitosa e sem tentar explorar falhas ou enviar conteúdo malicioso.",
      },
      {
        heading: "Próxima fase comercial",
        body: "Antes de habilitar vendas reais, publicação aberta, repasses e entrega de arquivos, estes termos serão ampliados com regras de vendedores, compradores, comissões, cancelamentos e moderação.",
      },
    ],
  },
  privacy: {
    kicker: "Cuidado com seus dados",
    title: "Privacidade.",
    intro:
      "Explicamos de forma simples quais dados entram nesta primeira versão e para que eles são usados.",
    sections: [
      {
        heading: "Dados coletados",
        body: "O login pode fornecer nome, e-mail e identificador da conta. O formulário para criadores coleta nome, e-mail e categoria de conteúdo para formar a primeira lista de interessados.",
      },
      {
        heading: "Como usamos os dados",
        body: "Usamos esses dados para autenticar, responder a solicitações, acompanhar interesse de criadores e manter o histórico da assinatura Pro. Não armazenamos dados de cartão; o checkout é processado pela Stripe.",
      },
      {
        heading: "Controle e transparência",
        body: "O catálogo desta fase é demonstrativo e não usa avaliações ou números de alunos como prova social real. Quando a operação comercial abrir, esta política será atualizada com retenção, direitos do titular e canais de atendimento.",
      },
    ],
  },
  refund: {
    kicker: "Antes de comprar",
    title: "Reembolso.",
    intro:
      "A operação de produtos está em preparação. A oferta será liberada somente quando houver entrega privada configurada.",
    sections: [
      {
        heading: "Assinatura Vendedora Pro",
        body: "A assinatura Pro usa checkout da Stripe e seu status é confirmado por webhook. Em caso de cobrança, cancelamento ou dúvida sobre uma transação, consulte o comprovante do checkout e solicite suporte pelo canal comercial que será informado na abertura pública.",
      },
      {
        heading: "Produtos digitais",
        body: "O teste de cartão ou Pix registra o status recebido por webhook, mas não libera arquivo ou área do aluno. Quando a operação real for liberada, cada oferta terá regras de cancelamento e reembolso visíveis antes do pagamento.",
      },
      {
        heading: "Sem promessas escondidas",
        body: "Se uma página não disser claramente que a compra está disponível, considere o conteúdo apenas uma demonstração e não envie dados de pagamento.",
      },
    ],
  },
  help: {
    kicker: "Orientação rápida",
    title: "Central de ajuda.",
    intro:
      "As respostas abaixo refletem exatamente o que já funciona e o que ainda está em construção.",
    sections: [
      {
        heading: "Quando poderei comprar um produto?",
        body: "A primeira oferta será liberada quando os vídeos reais e a área privada de aluno estiverem configurados. O acesso só será concedido após a confirmação do webhook assinado da Stripe.",
      },
      {
        heading: "Como publico meu curso ou material?",
        body: "Na primeira fase, entre em Para criadores e preencha o formulário de interesse. O cadastro é salvo para a abertura da turma inicial de criadores.",
      },
      {
        heading: "O que é a Vendedora Pro?",
        body: "É a assinatura para criadores, com checkout Stripe mensal ou anual. O painel só é liberado após a confirmação do webhook; métricas mostradas no painel atual são demonstrações.",
      },
      {
        heading: "Onde encontro termos e privacidade?",
        body: "Use os links no rodapé desta página. Eles também ficam disponíveis no rodapé da home, catálogo, página de venda e página Pro.",
      },
    ],
  },
};

function InfoPage({ kind }: { kind: InfoKind }) {
  const content = infoContent[kind];
  return (
    <div className="site-shell">
      <Header />
      <main className="info-page">
        <div className="info-heading">
          <span className="section-kicker">{content.kicker}</span>
          <h1>{content.title}</h1>
          <p>{content.intro}</p>
        </div>
        <div className="info-sections">
          {content.sections.map(section => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              <p>{section.body}</p>
            </section>
          ))}
        </div>
        <div className="info-related">
          <span>Também pode ajudar</span>
          <Link href="/ajuda">
            Central de ajuda <ArrowRight size={15} />
          </Link>
          <Link href="/vender">
            Quero vender <ArrowRight size={15} />
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function Terms() {
  return <InfoPage kind="terms" />;
}

export function Privacy() {
  return <InfoPage kind="privacy" />;
}

export function Refund() {
  return <InfoPage kind="refund" />;
}

export function Help() {
  return <InfoPage kind="help" />;
}
