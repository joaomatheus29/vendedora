import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Compass,
  CreditCard,
  Crown,
  FileText,
  Filter,
  GraduationCap,
  Heart,
  LayoutGrid,
  LockKeyhole,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Upload,
  Video,
  WandSparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

type Product = {
  title: string;
  creator: string;
  category: string;
  format: string;
  price: string;
  rating: string;
  students: string;
  color: string;
  icon: typeof BookOpen;
  badge?: string;
};

const products: Product[] = [
  {
    title: "Conteúdo que vende",
    creator: "por Marina Campos",
    category: "Marketing",
    format: "Mini-curso · 4 aulas",
    price: "R$ 49",
    rating: "4,9",
    students: "318 alunos",
    color: "coral",
    icon: Video,
    badge: "Mais procurado",
  },
  {
    title: "Kit de propostas freelance",
    creator: "por Estúdio Norte",
    category: "Negócios",
    format: "Templates · 32 arquivos",
    price: "R$ 29",
    rating: "4,8",
    students: "126 compras",
    color: "blue",
    icon: FileText,
  },
  {
    title: "IA para a rotina real",
    creator: "por Lucas Azevedo",
    category: "Tecnologia",
    format: "Aulas práticas · 6 módulos",
    price: "R$ 79",
    rating: "5,0",
    students: "204 alunos",
    color: "yellow",
    icon: WandSparkles,
  },
  {
    title: "Inglês para reuniões",
    creator: "por Camila Rocha",
    category: "Carreira",
    format: "Aula ao vivo + material",
    price: "R$ 39",
    rating: "4,9",
    students: "89 alunos",
    color: "green",
    icon: GraduationCap,
  },
];

const categories = [
  { label: "Todos", icon: LayoutGrid },
  { label: "Marketing", icon: Sparkles },
  { label: "Negócios", icon: Compass },
  { label: "Tecnologia", icon: WandSparkles },
  { label: "Carreira", icon: GraduationCap },
];

function ProductCard({ product }: { product: Product }) {
  const Icon = product.icon;
  return (
    <article className="product-card group">
      <div className={`product-art ${product.color}`}>
        <span className="format-pill"><Icon size={14} /> {product.format.split(" · ")[0]}</span>
        <div className="art-icon"><Icon size={42} strokeWidth={1.5} /></div>
        <button className="save-button" aria-label={`Salvar ${product.title}`}><Heart size={16} /></button>
      </div>
      <div className="product-body">
        <div className="eyebrow-row"><span>{product.category}</span>{product.badge && <b>{product.badge}</b>}</div>
        <h3>{product.title}</h3>
        <p className="creator">{product.creator}</p>
        <div className="product-meta"><span><Star size={14} fill="currentColor" /> {product.rating}</span><span>{product.students}</span></div>
        <div className="price-row"><strong>{product.price}</strong><Button variant="ghost" size="sm" className="card-action">Ver produto <ArrowRight size={15} /></Button></div>
      </div>
    </article>
  );
}

function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Vendedora início"><span className="brand-mark"><Star size={14} fill="currentColor" /></span>vendedora</Link>
        <nav className="desktop-nav" aria-label="Navegação principal">
          <Link href="/explorar">Explorar</Link>
          <a href="#como-funciona">Como funciona</a>
          <Link href="/vender">Para criadores</Link><Link href="/premium" className="premium-nav">Premium</Link>
        </nav>
        <div className="header-actions"><Button variant="ghost" className="login-button" onClick={() => startLogin()}>Entrar</Button><Link href="/vender"><Button className="header-cta">Quero vender <ArrowRight size={16} /></Button></Link></div>
      </div>
    </header>
  );
}

function ProCheckoutButton({ interval, className = "" }: { interval: "monthly" | "annual"; className?: string }) {
  const auth = useAuth();
  const checkout = trpc.payments.createCheckout.useMutation();
  const blankWindow = { current: null as Window | null };

  const startCheckout = () => {
    if (auth.loading || !auth.isAuthenticated) {
      startLogin();
      return;
    }
    blankWindow.current = window.open("about:blank", "_blank");
    checkout.mutate({ billingInterval: interval }, {
      onSuccess: ({ url }) => {
        toast.success("Abrimos o checkout seguro da Stripe em uma nova aba.");
        if (blankWindow.current) blankWindow.current.location.href = url;
        else window.location.assign(url);
      },
      onError: (error) => {
        blankWindow.current?.close();
        toast.error(error.message || "Não foi possível iniciar o pagamento.");
      },
    });
  };

  return <Button className={className} onClick={startCheckout} disabled={checkout.isPending}>
    {checkout.isPending ? "Preparando checkout..." : "Assinar Vendedora Pro"} <ArrowRight size={16} />
  </Button>;
}

function ExploreSection() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => products.filter((product) => {
    const matchesCategory = activeCategory === "Todos" || product.category === activeCategory;
    const matchesQuery = !query || `${product.title} ${product.creator} ${product.category}`.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  }), [activeCategory, query]);

  return <section className="explore-section" id="explorar">
    <div className="section-heading">
      <div><span className="section-kicker">Feito para a vida real</span><h2>Aprenda algo que muda<br /><em>sua próxima semana.</em></h2></div>
      <Link href="/explorar" className="text-link">Ver catálogo completo <ArrowRight size={17} /></Link>
    </div>
    <div className="explore-toolbar">
      <div className="category-tabs">{categories.map(({ label, icon: Icon }) => <button key={label} className={activeCategory === label ? "active" : ""} onClick={() => setActiveCategory(label)}><Icon size={16} />{label}</button>)}</div>
      <label className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar uma habilidade..." aria-label="Buscar produtos" /></label>
    </div>
    <div className="product-grid">{filtered.map((product) => <ProductCard key={product.title} product={product} />)}</div>
    {filtered.length === 0 && <div className="empty-state"><Search size={28} /><p>Nenhum produto encontrado ainda.</p><Button variant="outline" onClick={() => { setQuery(""); setActiveCategory("Todos"); }}>Limpar busca</Button></div>}
  </section>;
}

function Home() {
  return <div className="site-shell">
    <Header />
    <main>
      <section className="hero-section">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="sparkle-dot"><Sparkles size={13} /></span> Conhecimento feito por pessoas, para pessoas</div>
          <h1>O próximo passo<br /><span>começa aqui.</span></h1>
          <p className="hero-lede">Cursos, aulas e materiais práticos para você aprender no seu ritmo — e criadores independentes para ensinar o que sabem.</p>
          <div className="hero-actions"><Link href="/explorar"><Button size="lg" className="primary-cta">Explorar produtos <ArrowRight size={18} /></Button></Link><a href="#como-funciona" className="play-link"><span><Play size={14} fill="currentColor" /></span> Entenda em 1 minuto</a></div>
          <div className="hero-proof"><div className="avatar-stack"><span>MC</span><span>LA</span><span>CR</span><span>+1k</span></div><p><strong>1.000+ pessoas</strong><br />já estão aprendendo com a Vendedora</p></div>
        </div>
        <div className="hero-visual" aria-label="Destaques da Vendedora">
          <div className="visual-note note-top"><span className="note-icon coral-icon"><Check size={15} /></span><div><strong>Aprenda fazendo</strong><small>Conteúdo que cabe na rotina</small></div></div>
          <div className="hero-ticket"><div className="ticket-head"><span className="ticket-badge"><Sparkles size={14} /> em destaque</span><span>01 / 04</span></div><div className="ticket-illustration"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="ticket-sun"><WandSparkles size={44} strokeWidth={1.3} /></div></div><div className="ticket-content"><span className="tiny-label">MINI-CURSO</span><h3>Conteúdo que<br /><em>vende.</em></h3><p>Da ideia ao primeiro cliente, sem complicar.</p><div className="ticket-footer"><span>Marina Campos</span><strong>R$ 49</strong></div></div></div>
          <div className="visual-note note-bottom"><Clock3 size={18} /><span>Aulas curtas.<br /><strong>Resultado rápido.</strong></span></div>
          <div className="visual-star"><Star size={22} fill="currentColor" /></div>
        </div>
      </section>

      <ExploreSection />

      <section className="how-section" id="como-funciona">
        <div className="how-intro"><span className="section-kicker">Dois lados, uma ideia</span><h2>Conhecimento<br /><em>em movimento.</em></h2><p>A Vendedora aproxima quem tem algo valioso para ensinar de quem está pronto para aprender.</p></div>
        <div className="how-cards"><div className="how-card buyer-card"><span className="number">01</span><BookOpen size={25} /><h3>Para quem aprende</h3><p>Encontre conteúdo direto ao ponto, criado por quem vive o que ensina. Compre uma vez e acesse quando quiser.</p><a href="#explorar">Encontrar algo para mim <ArrowRight size={16} /></a></div><div className="how-card creator-card"><span className="number">02</span><Users size={25} /><h3>Para quem ensina</h3><p>Transforme sua experiência em um produto digital. Publique, alcance novas pessoas e cresça com seu conhecimento.</p><Link href="/vender">Quero publicar <ArrowRight size={16} /></Link></div></div>
      </section>

      <section className="creator-banner"><div><span className="section-kicker light-kicker">Seu conhecimento tem valor</span><h2>Publique o que você sabe.<br /><em>A gente ajuda a encontrar quem precisa.</em></h2></div><Link href="/vender"><Button size="lg" className="light-cta">Começar a vender <ArrowRight size={18} /></Button></Link></section>
    </main>
    <footer className="site-footer"><div className="footer-brand"><Link href="/" className="brand"><span className="brand-mark"><Star size={14} fill="currentColor" /></span>vendedora</Link><p>Conhecimento que encontra<br />a pessoa certa.</p></div><div className="footer-links"><div><strong>Descobrir</strong><a href="#explorar">Produtos</a><a href="#como-funciona">Como funciona</a><Link href="/premium">Plano Pro</Link></div><div><strong>Criar</strong><Link href="/vender">Venda na Vendedora</Link><a href="#">Central de ajuda</a></div><div><strong>Vendedora</strong><Link href="/sobre">Sobre nós</Link><a href="#">Termos e privacidade</a></div></div><div className="footer-bottom"><span>© 2026 Vendedora</span><span>Produzido por João Matheus</span><span>Feito para quem faz acontecer.</span></div></footer>
  </div>;
}

export function Explore() {
  return <div className="site-shell"><Header /><main className="inner-page"><div className="page-heading"><span className="section-kicker">Catálogo aberto</span><h1>Encontre seu<br /><em>próximo avanço.</em></h1><p>Produtos digitais práticos para aprender uma habilidade, resolver um problema ou começar algo novo.</p></div><ExploreSection /></main></div>;
}

export function Sell() {
  const [submitted, setSubmitted] = useState(false);
  return <div className="site-shell"><Header /><main className="sell-page"><div className="sell-copy"><span className="section-kicker">Para criadores</span><h1>O que você sabe<br /><em>pode ir mais longe.</em></h1><p>Na Vendedora, você publica seu curso, aula ou material e encontra pessoas que realmente querem aprender com você.</p><div className="sell-points"><span><Check size={16} /> Publique no seu ritmo</span><span><Check size={16} /> Alcance novos alunos</span><span><Check size={16} /> Cresça com seu conhecimento</span></div></div><div className="interest-card"><span className="interest-icon"><WandSparkles size={22} /></span><h2>Seja um dos primeiros.</h2><p>Estamos abrindo a plataforma para um grupo pequeno de criadores. Deixe seu contato e conte o que você quer ensinar.</p>{submitted ? <div className="success-state"><Check size={24} /><strong>Recebemos seu interesse.</strong><span>Vamos avisar quando a primeira turma de criadores abrir.</span></div> : <form onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}><input required type="text" placeholder="Seu nome" aria-label="Seu nome" /><input required type="email" placeholder="Seu melhor e-mail" aria-label="Seu melhor e-mail" /><select defaultValue="" required aria-label="O que você quer vender"><option value="" disabled>O que você quer vender?</option><option>Curso ou minicurso</option><option>Aulas ao vivo</option><option>Ebook ou material</option><option>Templates e ferramentas</option></select><Button type="submit" className="full-button">Quero vender na Vendedora <ArrowRight size={17} /></Button><small>Sem spam. Só novidades importantes sobre o lançamento.</small></form>}</div></main></div>;
}

export function Premium() {
  const [annual, setAnnual] = useState(false);
  const price = annual ? "R$ 29,90" : "R$ 39,90";
  const interval = annual ? "annual" : "monthly";
  return <div className="site-shell"><Header /><main className="premium-page">
    <section className="premium-hero"><div><span className="premium-label"><Crown size={15} /> Vendedora Pro</span><h1>Seu conhecimento<br /><em>merece uma estrutura melhor.</em></h1><p>Menos tarefas manuais. Mais clareza para criar, vender e acompanhar o que está dando certo.</p><div className="premium-hero-actions"><a href="#planos" className="premium-primary-link"><Button size="lg" className="primary-cta">Conhecer os planos <ArrowRight size={18} /></Button></a><span><ShieldCheck size={16} /> Cancele quando quiser</span></div></div><div className="premium-hero-card"><div className="plan-card-top"><span className="plan-badge">PRO</span><Crown size={22} /></div><strong>Para criadores<br />que levam a sério.</strong><div className="plan-mini-stat"><BarChart3 size={16} /><span><b>+28%</b><small>alcance médio com vitrine destacada</small></span></div></div></section>
    <section className="pricing-section" id="planos"><div className="pricing-heading"><span className="section-kicker">Escolha seu ritmo</span><h2>Comece simples.<br /><em>Cresça sem travar.</em></h2><div className="billing-toggle"><span className={!annual ? "selected" : ""}>Mensal</span><button onClick={() => setAnnual(!annual)} className={annual ? "on" : ""} aria-label="Alternar cobrança anual"><i /></button><span className={annual ? "selected" : ""}>Anual <b>-25%</b></span></div></div><div className="plans-grid"><div className="pricing-card"><span className="plan-type">Essencial</span><h3>Para começar a publicar</h3><div className="plan-price"><strong>R$ 0</strong><span>/ sempre</span></div><p>O básico para transformar uma ideia em seu primeiro produto.</p><ul><li><Check size={16} /> 1 produto publicado</li><li><Check size={16} /> Página de vendas padrão</li><li><Check size={16} /> Acesso ao catálogo</li><li><Check size={16} /> Suporte por e-mail</li></ul><Button variant="outline" className="plan-button">Plano atual</Button></div><div className="pricing-card featured-plan"><div className="popular-ribbon">Mais escolhido</div><span className="plan-type">Vendedora Pro</span><h3>Para vender com mais autonomia</h3><div className="plan-price"><strong>{price}</strong><span>{annual ? "/ mês, cobrado anualmente" : "/ mês"}</span></div><p>Tudo o que você precisa para profissionalizar sua operação.</p><ul><li><Check size={16} /> Produtos ilimitados</li><li><Check size={16} /> Página personalizada</li><li><Check size={16} /> Analytics e relatórios</li><li><Check size={16} /> Cupons e afiliados</li><li><Check size={16} /> Destaque no catálogo</li><li><Check size={16} /> Suporte prioritário</li></ul><ProCheckoutButton interval={interval} className="plan-button premium-button" /></div></div></section>
    <section className="premium-benefits"><span className="section-kicker">Pensado para o seu próximo nível</span><h2>Ferramentas que fazem<br /><em>o trabalho aparecer.</em></h2><div className="benefits-grid"><div><Upload size={20} /><h3>Publique sem limite</h3><p>Organize cursos, aulas e materiais em uma vitrine que é sua.</p></div><div><BarChart3 size={20} /><h3>Veja o que importa</h3><p>Entenda seus acessos, conversões e produtos favoritos.</p></div><div><Users size={20} /><h3>Crie sua comunidade</h3><p>Construa uma base de alunos e mantenha a conversa por perto.</p></div><div><ShieldCheck size={20} /><h3>Venda com confiança</h3><p>Recursos pensados para dar uma experiência melhor a quem compra.</p></div></div></section>
  </main></div>;
}

export function Dashboard() {
  const auth = useAuth();
  const entitlement = trpc.payments.entitlement.useQuery(undefined, { enabled: auth.isAuthenticated });
  if (auth.loading) return <AccessState title="Preparando seu painel." copy="Um instante enquanto confirmamos sua sessão." />;
  if (!auth.isAuthenticated) return <div className="site-shell"><Header /><main className="access-page"><div className="access-card"><div className="access-lock"><LockKeyhole size={24} /></div><span className="section-kicker">Área protegida</span><h1>Seu painel fica aqui.</h1><p>Entre na sua conta para acessar métricas, produtos e recursos exclusivos do Vendedora Pro.</p><div className="access-actions"><Button className="primary-cta" onClick={() => startLogin()}>Entrar na Vendedora <ArrowRight size={17} /></Button><Link href="/premium" className="text-link">Conhecer o Premium <ArrowRight size={16} /></Link></div></div></main></div>;
  if (entitlement.isLoading) return <AccessState title="Confirmando seu plano." copy="Estamos verificando o entitlement salvo da sua assinatura." />;
  if (!entitlement.data?.isActive) return <div className="site-shell"><Header /><main className="access-page"><div className="access-card"><div className="access-lock"><Crown size={24} /></div><span className="section-kicker">Vendedora Pro</span><h1>Ative seu painel de criador.</h1><p>O painel é liberado depois que a Stripe confirma sua assinatura. Você pode voltar para o checkout a qualquer momento.</p><div className="access-actions"><ProCheckoutButton interval="monthly" className="primary-cta" /><Link href="/pagamentos" className="text-link">Ver histórico <ArrowRight size={16} /></Link></div></div></main></div>;
  return <div className="site-shell"><Header /><main className="dashboard-page"><div className="dashboard-top"><div><span className="section-kicker">Área do criador</span><h1>Bom dia, {auth.user?.name?.split(" ")[0] || "criador"}.</h1><p>Seu próximo produto já pode começar aqui.</p></div><span className="dashboard-plan"><Crown size={15} /> Vendedora Pro</span></div><div className="dashboard-stats"><div><span>Receita este mês</span><strong>R$ 2.840</strong><small className="positive">↑ 18,4% vs. mês passado</small></div><div><span>Alunos ativos</span><strong>318</strong><small>+42 neste mês</small></div><div><span>Visualizações</span><strong>4.921</strong><small>Conversão de 6,4%</small></div></div><div className="dashboard-grid"><section className="dashboard-panel"><div className="panel-heading"><div><span className="section-kicker">Seus produtos</span><h2>O que está no ar</h2></div><Button className="small-action"><Upload size={15} /> Novo produto</Button></div><div className="product-row"><div className="row-art coral"><Video size={20} /></div><div><strong>Conteúdo que vende</strong><span>Mini-curso · Publicado</span></div><b>R$ 1.764</b><ArrowUpRight size={17} /></div><div className="product-row"><div className="row-art blue"><FileText size={20} /></div><div><strong>Kit de propostas freelance</strong><span>Template · Publicado</span></div><b>R$ 1.076</b><ArrowUpRight size={17} /></div><Link href="/pagamentos" className="full-panel-link">Ver histórico de pagamentos <ArrowRight size={15} /></Link></section><section className="dashboard-panel next-panel"><span className="next-icon"><Sparkles size={19} /></span><span className="section-kicker">Próximo passo</span><h2>Crie seu primeiro cupom</h2><p>Ofertas pontuais ajudam você a transformar interesse em decisão.</p><Button className="small-action">Criar cupom <ArrowRight size={15} /></Button><div className="progress-line"><span /></div><small>1 de 4 recursos Pro explorados</small></section></div></main></div>;
}

function AccessState({ title, copy }: { title: string; copy: string }) {
  return <div className="site-shell"><Header /><main className="access-page"><div className="access-card"><div className="access-lock"><LockKeyhole size={24} /></div><span className="section-kicker">Verificando acesso</span><h1>{title}</h1><p>{copy}</p></div></main></div>;
}

function paymentLabel(status: string) {
  if (status === "paid" || status === "succeeded") return "Confirmado";
  if (status === "failed") return "Falhou";
  return "Em processamento";
}

export function Payments() {
  const auth = useAuth();
  const history = trpc.payments.history.useQuery(undefined, { enabled: auth.isAuthenticated });
  if (auth.loading) return <AccessState title="Abrindo seus pagamentos." copy="Um instante enquanto confirmamos sua sessão." />;
  if (!auth.isAuthenticated) return <div className="site-shell"><Header /><main className="access-page"><div className="access-card"><div className="access-lock"><CreditCard size={24} /></div><span className="section-kicker">Histórico protegido</span><h1>Entre para ver suas cobranças.</h1><p>O histórico de pagamentos fica associado à sua conta Vendedora.</p><div className="access-actions"><Button className="primary-cta" onClick={() => startLogin()}>Entrar na Vendedora <ArrowRight size={17} /></Button><Link href="/premium" className="text-link">Conhecer o Pro <ArrowRight size={16} /></Link></div></div></main></div>;
  return <div className="site-shell"><Header /><main className="payments-page"><div className="payments-heading"><div><span className="section-kicker">Conta Vendedora</span><h1>Histórico de pagamentos.</h1><p>Veja o status das assinaturas e cobranças da Vendedora Pro.</p></div><Link href="/painel" className="text-link">Voltar ao painel <ArrowRight size={16} /></Link></div><section className="payments-card"><div className="payments-card-heading"><div><CreditCard size={19} /><h2>Suas cobranças</h2></div><span>Até 25 registros</span></div>{history.isLoading ? <div className="payments-empty">Carregando seu histórico...</div> : history.data?.length ? <div className="payment-list">{history.data.map((payment) => <div className="payment-item" key={payment.stripeCheckoutSessionId}><div className="payment-item-icon"><CheckCircle2 size={18} /></div><div className="payment-item-main"><strong>{payment.itemName}</strong><span>{new Date(payment.createdAt).toLocaleDateString("pt-BR")} · {payment.currency.toUpperCase()}</span></div><div className="payment-item-amount"><strong>{(payment.amount / 100).toLocaleString("pt-BR", { style: "currency", currency: payment.currency.toUpperCase() })}</strong><span className={`payment-status ${payment.status}`}>{paymentLabel(payment.status)}</span></div></div>)}</div> : <div className="payments-empty"><CreditCard size={25} /><strong>Nenhum pagamento encontrado.</strong><span>Quando você iniciar uma assinatura, a confirmação aparecerá aqui.</span><Link href="/premium" className="text-link">Conhecer a Vendedora Pro <ArrowRight size={16} /></Link></div>}</section></main></div>;
}

export function About() {
  return <div className="site-shell"><Header /><main className="about-page"><div className="about-stamp"><Star size={22} fill="currentColor" /><span>VENDORA<br />DESDE 2026</span></div><div className="about-copy"><span className="section-kicker">Por que existimos</span><h1>Ideias boas<br /><em>merecem circular.</em></h1><p>A Vendedora nasceu para tornar mais simples transformar experiência em produto — e encontrar conhecimento útil sem perder tempo em promessas vazias.</p><Link href="/explorar"><Button size="lg" className="primary-cta">Explorar a plataforma <ArrowRight size={18} /></Button></Link></div></main></div>;
}

export default Home;
