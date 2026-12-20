import { useEffect, useMemo, useState } from "react";
import { Link, useRoute } from "wouter";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  Compass,
  CreditCard,
  Crown,
  FileText,
  GraduationCap,
  Heart,
  Landmark,
  LayoutGrid,
  LockKeyhole,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  RefreshCcw,
  Upload,
  Video,
  WandSparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import type { DigitalProductSlug } from "../../../server/products";
import { toast } from "sonner";

type Product = {
  slug: string;
  title: string;
  creator: string;
  category: string;
  format: string;
  price: string;
  description: string;
  includes: string[];
  color: string;
  icon: LucideIcon;
  videoTitle: string;
  badge?: string;
};

const DEMO_VIDEO_URL = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

const products: Product[] = [
  {
    slug: "conteudo-que-vende",
    title: "Conteúdo que vende",
    creator: "por Marina Campos",
    category: "Marketing",
    format: "Mini-curso · 4 aulas",
    price: "R$ 49,00",
    description: "Um roteiro prático para transformar uma ideia em conteúdo claro, útil e pronto para apresentar a clientes.",
    includes: ["4 aulas curtas", "Roteiro de planejamento", "Checklist de publicação"],
    color: "coral",
    icon: Video,
    videoTitle: "Como transformar uma ideia em conteúdo",
    badge: "Mais procurado",
  },
  {
    slug: "kit-de-propostas-freelance",
    title: "Kit de propostas freelance",
    creator: "por Estúdio Norte",
    category: "Negócios",
    format: "Mini-curso · 3 aulas",
    price: "R$ 29,00",
    description: "Um curso direto para montar propostas freelance mais claras, profissionais e fáceis de apresentar.",
    includes: ["3 aulas curtas", "Modelos de escopo", "Guia de apresentação"],
    color: "blue",
    icon: FileText,
    videoTitle: "A estrutura de uma proposta que explica valor",
  },
  {
    slug: "ia-para-a-rotina-real",
    title: "IA para a rotina real",
    creator: "por Lucas Azevedo",
    category: "Tecnologia",
    format: "Mini-curso · 6 aulas",
    price: "R$ 79,00",
    description: "Aulas diretas para usar inteligência artificial em tarefas comuns sem depender de jargão técnico.",
    includes: ["6 aulas práticas", "Exemplos de prompts", "Material de apoio"],
    color: "yellow",
    icon: WandSparkles,
    videoTitle: "O primeiro fluxo de IA para a rotina",
  },
  {
    slug: "ingles-para-reunioes",
    title: "Inglês para reuniões",
    creator: "por Camila Rocha",
    category: "Carreira",
    format: "Mini-curso · 4 aulas",
    price: "R$ 39,00",
    description: "Um curso leve para participar de reuniões em inglês com mais segurança e objetividade.",
    includes: ["4 aulas curtas", "Material de revisão", "Exercícios de conversação"],
    color: "green",
    icon: GraduationCap,
    videoTitle: "Frases essenciais para abrir uma reunião",
  },
];

const categories = [
  { label: "Todos", icon: LayoutGrid },
  { label: "Marketing", icon: Sparkles },
  { label: "Negócios", icon: Compass },
  { label: "Tecnologia", icon: WandSparkles },
  { label: "Carreira", icon: GraduationCap },
];

function useFavorite(slug: string) {
  const storageKey = `vendedora:favorite:${slug}`;
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(window.localStorage.getItem(storageKey) === "true");
  }, [storageKey]);

  const toggle = () => {
    setSaved((current) => {
      const next = !current;
      window.localStorage.setItem(storageKey, String(next));
      return next;
    });
  };

  return { saved, toggle };
}

function ProductCard({ product }: { product: Product }) {
  const Icon = product.icon;
  const { saved, toggle } = useFavorite(product.slug);

  return (
    <article className="product-card group">
      <Link href={`/produto/${product.slug}`} className="product-card-link">
        <div className={`product-art ${product.color}`}>
          <span className="format-pill"><Icon size={14} /> {product.format.split(" · ")[0]}</span>
          <div className="art-icon"><Icon size={42} strokeWidth={1.5} /></div>
        </div>
        <div className="product-body">
          <div className="eyebrow-row"><span>{product.category}</span>{product.badge && <b>{product.badge}</b>}</div>
          <h3>{product.title}</h3>
          <p className="creator">{product.creator}</p>
          <div className="product-meta"><span><Sparkles size={13} /> Produto de exemplo</span><span>Checkout sandbox</span></div>
          <div className="price-row"><strong>{product.price}</strong><span className="card-action">Ver produto <ArrowRight size={15} /></span></div>
        </div>
      </Link>
      <button
        className={`save-button ${saved ? "saved" : ""}`}
        aria-label={`${saved ? "Remover dos salvos" : "Salvar"} ${product.title}`}
        aria-pressed={saved}
        onClick={toggle}
      >
        <Heart size={16} fill={saved ? "currentColor" : "none"} />
      </button>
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
          <a href="/#como-funciona">Como funciona</a>
          <Link href="/vender">Para criadores</Link>
          <Link href="/premium" className="premium-nav">Premium</Link>
        </nav>
        <div className="header-actions"><Button variant="ghost" className="login-button" onClick={() => startLogin()}>Entrar</Button><Link href="/vender"><Button className="header-cta">Quero vender <ArrowRight size={16} /></Button></Link></div>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand"><Link href="/" className="brand"><span className="brand-mark"><Star size={14} fill="currentColor" /></span>vendedora</Link><p>Conhecimento que encontra<br />a pessoa certa.</p></div>
      <div className="footer-links">
        <div><strong>Descobrir</strong><a href="/#explorar">Produtos</a><a href="/#como-funciona">Como funciona</a><Link href="/premium">Plano Pro</Link></div>
        <div><strong>Criar</strong><Link href="/vender">Venda na Vendedora</Link><Link href="/ajuda">Central de ajuda</Link></div>
        <div><strong>Vendedora</strong><Link href="/sobre">Sobre nós</Link><Link href="/termos">Termos</Link><Link href="/privacidade">Privacidade</Link><Link href="/reembolso">Reembolso</Link></div>
      </div>
      <div className="footer-bottom"><span>© 2026 Vendedora</span><span>Produzido por João Matheus</span><span>Feito para quem faz acontecer.</span></div>
    </footer>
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

function ProductCheckoutButton({ productSlug }: { productSlug: DigitalProductSlug }) {
  const auth = useAuth();
  const checkout = trpc.marketplace.createCheckout.useMutation();
  const blankWindow = { current: null as Window | null };
  const startCheckout = () => {
    if (auth.loading || !auth.isAuthenticated) {
      startLogin();
      return;
    }
    blankWindow.current = window.open("about:blank", "_blank");
    checkout.mutate({ productSlug }, {
      onSuccess: ({ url }) => {
        toast.success("Abrimos o checkout sandbox seguro da Stripe.");
        if (blankWindow.current) blankWindow.current.location.href = url;
        else window.location.assign(url);
      },
      onError: (error) => {
        blankWindow.current?.close();
        toast.error(error.message || "Não foi possível iniciar o checkout sandbox.");
      },
    });
  };
  return <Button className="primary-cta" onClick={startCheckout} disabled={checkout.isPending}>
    {checkout.isPending ? "Preparando checkout..." : "Testar checkout sandbox"} <CreditCard size={17} />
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
    <div className="catalog-disclosure"><Sparkles size={15} /><span><strong>Sandbox de pagamentos.</strong> O checkout de teste aceita cartão e Pix; não há entrega real de arquivo nesta fase.</span></div>
    <div className="product-grid">{filtered.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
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
          <div className="hero-actions"><Link href="/explorar"><Button size="lg" className="primary-cta">Explorar produtos <ArrowRight size={18} /></Button></Link><a href="#como-funciona" className="play-link"><span><Play size={14} fill="currentColor" /></span> Veja como funciona</a></div>
          <div className="hero-proof"><span className="demo-proof-icon"><Sparkles size={16} /></span><p><strong>Catálogo em construção</strong><br />Uma primeira seleção demonstrativa para validar a experiência.</p></div>
        </div>
        <div className="hero-visual" aria-label="Destaques demonstrativos da Vendedora">
          <div className="visual-note note-top"><span className="note-icon coral-icon"><Check size={15} /></span><div><strong>Aprenda fazendo</strong><small>Conteúdo que cabe na rotina</small></div></div>
          <div className="hero-ticket"><div className="ticket-head"><span className="ticket-badge"><Sparkles size={14} /> amostra</span><span>01 / 04</span></div><div className="ticket-illustration"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="ticket-sun"><WandSparkles size={44} strokeWidth={1.3} /></div></div><div className="ticket-content"><span className="tiny-label">MINI-CURSO · EXEMPLO</span><h3>Conteúdo que<br /><em>vende.</em></h3><p>Da ideia ao primeiro cliente, sem complicar.</p><div className="ticket-footer"><span>Marina Campos</span><strong>R$ 49</strong></div></div></div>
          <div className="visual-note note-bottom"><Clock3 size={18} /><span>Aulas curtas.<br /><strong>Resultado rápido.</strong></span></div>
          <div className="visual-star"><Star size={22} fill="currentColor" /></div>
        </div>
      </section>

      <ExploreSection />

      <section className="how-section" id="como-funciona">
        <div className="how-intro"><span className="section-kicker">Dois lados, uma ideia</span><h2>Conhecimento<br /><em>em movimento.</em></h2><p>A Vendedora aproxima quem tem algo valioso para ensinar de quem está pronto para aprender.</p></div>
        <div className="how-cards"><div className="how-card buyer-card"><span className="number">01</span><BookOpen size={25} /><h3>Para quem aprende</h3><p>Encontre conteúdo direto ao ponto, criado por quem vive o que ensina. A compra de produtos será habilitada na próxima fase.</p><a href="#explorar">Encontrar algo para mim <ArrowRight size={16} /></a></div><div className="how-card creator-card"><span className="number">02</span><Users size={25} /><h3>Para quem ensina</h3><p>Transforme sua experiência em um produto digital. Entre na lista de criadores e acompanhe a abertura da plataforma.</p><Link href="/vender">Quero publicar <ArrowRight size={16} /></Link></div></div>
      </section>

      <section className="creator-banner"><div><span className="section-kicker light-kicker">Seu conhecimento tem valor</span><h2>Publique o que você sabe.<br /><em>A gente ajuda a encontrar quem precisa.</em></h2></div><Link href="/vender"><Button size="lg" className="light-cta">Começar a vender <ArrowRight size={18} /></Button></Link></section>
    </main>
    <SiteFooter />
  </div>;
}

export function Explore() {
  return <div className="site-shell"><Header /><main className="inner-page"><div className="page-heading"><span className="section-kicker">Catálogo aberto</span><h1>Encontre seu<br /><em>próximo avanço.</em></h1><p>Produtos digitais práticos para aprender uma habilidade, resolver um problema ou começar algo novo. A vitrine atual é demonstrativa enquanto a operação de compra é finalizada.</p></div><ExploreSection /></main><SiteFooter /></div>;
}

export function ProductDetails() {
  const [, params] = useRoute("/produto/:slug");
  const product = products.find((item) => item.slug === params?.slug);
  if (!product) return <div className="site-shell"><Header /><main className="access-page"><div className="access-card"><div className="access-lock"><Search size={24} /></div><span className="section-kicker">Produto não encontrado</span><h1>Essa página não existe.</h1><p>Volte ao catálogo para escolher outro produto demonstrativo.</p><Link href="/explorar" className="text-link">Voltar ao catálogo <ArrowRight size={16} /></Link></div></main><SiteFooter /></div>;
  const Icon = product.icon;
  return <div className="site-shell"><Header /><main className="product-detail-page"><Link href="/explorar" className="back-link"><ArrowRight size={15} className="back-arrow" /> Voltar ao catálogo</Link><div className="product-detail-grid"><div className={`product-detail-art ${product.color}`}><span className="detail-demo-badge"><Sparkles size={14} /> Curso demonstrativo</span><div className="detail-art-icon"><Icon size={76} strokeWidth={1.25} /></div></div><article className="product-detail-copy"><span className="section-kicker">{product.category} · {product.format}</span><h1>{product.title}</h1><p className="detail-creator">{product.creator}</p><p className="detail-description">{product.description}</p><div className="detail-price"><strong>{product.price}</strong><span>valor de teste</span></div><div className="detail-notice"><strong>Checkout sandbox disponível</strong><span>Use dados de teste da Stripe para validar cartão ou Pix. O webhook confirma o pedido, mas este curso demonstrativo não libera uma área de aluno real.</span></div><ProductCheckoutButton productSlug={product.slug as DigitalProductSlug} /><Link href="/vender" className="text-link">Quero publicar um curso real <ArrowRight size={16} /></Link></article></div><section className="course-preview"><div className="course-preview-heading"><div><span className="section-kicker">Aula em vídeo</span><h2>{product.videoTitle}</h2></div><span className="course-video-badge"><Video size={14} /> Prévia · 01</span></div><video className="course-video" controls preload="metadata" playsInline><source src={DEMO_VIDEO_URL} type="video/mp4" />Seu navegador não suporta vídeo HTML5.</video><p className="course-video-caption">Vídeo demonstrativo para mostrar a experiência de uma aula dentro do curso.</p></section><section className="included-card"><span className="section-kicker">O que este curso inclui</span><h2>Uma experiência clara do começo ao fim.</h2><div className="included-grid">{product.includes.map((item) => <div key={item}><Check size={17} /><span>{item}</span></div>)}</div></section></main><SiteFooter /></div>;
}

export function Sell() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", category: "", website: "" });
  const leadMutation = trpc.creatorLeads.create.useMutation({
    onSuccess: () => setSubmitted(true),
    onError: (error) => toast.error(error.message || "Não foi possível registrar seu interesse. Tente novamente."),
  });

  const updateField = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    leadMutation.mutate(form);
  };

  return <div className="site-shell"><Header /><main className="sell-page"><div className="sell-copy"><span className="section-kicker">Para criadores</span><h1>O que você sabe<br /><em>pode ir mais longe.</em></h1><p>Na Vendedora, você publica seu curso, aula ou material e encontra pessoas que realmente querem aprender com você. Estamos formando a primeira turma de criadores.</p><div className="sell-points"><span><Check size={16} /> Publique no seu ritmo</span><span><Check size={16} /> Alcance novos alunos</span><span><Check size={16} /> Cresça com seu conhecimento</span></div></div><div className="interest-card"><span className="interest-icon"><WandSparkles size={22} /></span><h2>Seja um dos primeiros.</h2><p>Deixe seu contato. O cadastro será salvo para avisarmos quando a primeira turma de criadores abrir.</p>{submitted ? <div className="success-state"><Check size={24} /><strong>Interesse registrado.</strong><span>Seu contato foi salvo. Vamos avisar quando a primeira turma de criadores abrir.</span><button className="text-button" onClick={() => { setSubmitted(false); setForm({ name: "", email: "", category: "", website: "" }); }}>Enviar outro interesse</button></div> : <form onSubmit={handleSubmit}><input required type="text" value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="Seu nome" aria-label="Seu nome" /><input required type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} placeholder="Seu melhor e-mail" aria-label="Seu melhor e-mail" /><select value={form.category} onChange={(event) => updateField("category", event.target.value)} required aria-label="O que você quer vender"><option value="" disabled>O que você quer vender?</option><option>Curso ou minicurso</option><option>Aulas ao vivo</option><option>Ebook ou material</option><option>Templates e ferramentas</option></select><input className="honeypot" tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => updateField("website", event.target.value)} aria-hidden="true" /><Button type="submit" className="full-button" disabled={leadMutation.isPending}>{leadMutation.isPending ? "Salvando seu interesse..." : <>Quero vender na Vendedora <ArrowRight size={17} /></>}</Button><small>Sem spam. Só novidades importantes sobre o lançamento.</small></form>}</div></main><SiteFooter /></div>;
}

export function Premium() {
  const [annual, setAnnual] = useState(false);
  const price = annual ? "R$ 29,90" : "R$ 39,90";
  const interval = annual ? "annual" : "monthly";
  return <div className="site-shell"><Header /><main className="premium-page">
    <section className="premium-hero"><div><span className="premium-label"><Crown size={15} /> Vendedora Pro</span><h1>Seu conhecimento<br /><em>merece uma estrutura melhor.</em></h1><p>Menos tarefas manuais. Mais clareza para criar, vender e acompanhar o que está dando certo.</p><div className="premium-hero-actions"><a href="#planos" className="premium-primary-link"><Button size="lg" className="primary-cta">Conhecer os planos <ArrowRight size={18} /></Button></a><span><ShieldCheck size={16} /> Cancele quando quiser</span></div></div><div className="premium-hero-card"><div className="plan-card-top"><span className="plan-badge">PRO</span><Crown size={22} /></div><strong>Para criadores<br />que levam a sério.</strong><div className="plan-mini-stat"><BarChart3 size={16} /><span><b>Estrutura Pro</b><small>recursos para organizar sua operação</small></span></div></div></section>
    <section className="pricing-section" id="planos"><div className="pricing-heading"><div><span className="section-kicker">Escolha seu ritmo</span><h2>Comece simples.<br /><em>Cresça sem travar.</em></h2></div><div className="billing-toggle"><span className={!annual ? "selected" : ""}>Mensal</span><button onClick={() => setAnnual(!annual)} className={annual ? "on" : ""} aria-label="Alternar cobrança anual"><i /></button><span className={annual ? "selected" : ""}>Anual <b>-25%</b></span></div></div><div className="plans-grid"><div className="pricing-card"><span className="plan-type">Essencial</span><h3>Para começar a publicar</h3><div className="plan-price"><strong>R$ 0</strong><span>/ sempre</span></div><p>O básico para transformar uma ideia em seu primeiro produto.</p><ul><li><Check size={16} /> 1 produto publicado</li><li><Check size={16} /> Página de vendas padrão</li><li><Check size={16} /> Acesso ao catálogo</li><li><Check size={16} /> Suporte por e-mail</li></ul><Button variant="outline" className="plan-button">Plano atual</Button></div><div className="pricing-card featured-plan"><div className="popular-ribbon">Mais escolhido</div><span className="plan-type">Vendedora Pro</span><h3>Para vender com mais autonomia</h3><div className="plan-price"><strong>{price}</strong><span>{annual ? "/ mês, cobrado anualmente" : "/ mês"}</span></div>{annual && <p className="annual-total">R$ 358,80 cobrados uma vez por ano.</p>}<p>Tudo o que você precisa para profissionalizar sua operação.</p><ul><li><Check size={16} /> Produtos ilimitados</li><li><Check size={16} /> Página personalizada</li><li><Check size={16} /> Analytics e relatórios</li><li><Check size={16} /> Cupons e afiliados</li><li><Check size={16} /> Destaque no catálogo</li><li><Check size={16} /> Suporte prioritário</li></ul><ProCheckoutButton interval={interval} className="plan-button premium-button" /></div></div></section>
    <section className="premium-benefits"><span className="section-kicker">Pensado para o seu próximo nível</span><h2>Ferramentas que fazem<br /><em>o trabalho aparecer.</em></h2><div className="benefits-grid"><div><Upload size={20} /><h3>Publique sem limite</h3><p>Organize cursos, aulas e materiais em uma vitrine que é sua.</p></div><div><BarChart3 size={20} /><h3>Veja o que importa</h3><p>Entenda seus acessos, conversões e produtos favoritos.</p></div><div><Users size={20} /><h3>Crie sua comunidade</h3><p>Construa uma base de alunos e mantenha a conversa por perto.</p></div><div><ShieldCheck size={20} /><h3>Venda com confiança</h3><p>Recursos pensados para dar uma experiência melhor a quem compra.</p></div></div></section>
  </main><SiteFooter /></div>;
}

export function Dashboard() {
  const auth = useAuth();
  const entitlement = trpc.payments.entitlement.useQuery(undefined, { enabled: auth.isAuthenticated });
  if (auth.loading) return <AccessState title="Preparando seu painel." copy="Um instante enquanto confirmamos sua sessão." />;
  if (!auth.isAuthenticated) return <div className="site-shell"><Header /><main className="access-page"><div className="access-card"><div className="access-lock"><LockKeyhole size={24} /></div><span className="section-kicker">Área protegida</span><h1>Seu painel fica aqui.</h1><p>Entre na sua conta para acessar métricas, produtos e recursos exclusivos da Vendedora Pro.</p><div className="access-actions"><Button className="primary-cta" onClick={() => startLogin()}>Entrar na Vendedora <ArrowRight size={17} /></Button><Link href="/premium" className="text-link">Conhecer o Premium <ArrowRight size={16} /></Link></div></div></main></div>;
  if (entitlement.isLoading) return <AccessState title="Confirmando seu plano." copy="Estamos verificando o entitlement salvo da sua assinatura." />;
  if (!entitlement.data?.isActive) return <div className="site-shell"><Header /><main className="access-page"><div className="access-card"><div className="access-lock"><Crown size={24} /></div><span className="section-kicker">Vendedora Pro</span><h1>Ative seu painel de criador.</h1><p>O painel é liberado depois que a Stripe confirma sua assinatura. Você pode voltar para o checkout a qualquer momento.</p><div className="access-actions"><ProCheckoutButton interval="monthly" className="primary-cta" /><Link href="/pagamentos" className="text-link">Ver histórico <ArrowRight size={16} /></Link></div></div></main></div>;
  return <div className="site-shell"><Header /><main className="dashboard-page"><div className="dashboard-top"><div><span className="section-kicker">Área do criador</span><h1>Bom dia, {auth.user?.name?.split(" ")[0] || "criador"}.</h1><p>Seu próximo produto já pode começar aqui.</p></div><span className="dashboard-plan"><Crown size={15} /> Vendedora Pro</span></div><div className="dashboard-stats"><div><span>Receita este mês</span><strong>R$ 2.840</strong><small className="positive">↑ 18,4% vs. mês passado</small></div><div><span>Alunos ativos</span><strong>318</strong><small>+42 neste mês</small></div><div><span>Visualizações</span><strong>4.921</strong><small>Conversão de 6,4%</small></div></div><div className="dashboard-demo-note"><Sparkles size={15} /> Métricas de demonstração — dados reais entram quando seus produtos forem publicados.</div><div className="dashboard-grid"><section className="dashboard-panel"><div className="panel-heading"><div><span className="section-kicker">Seus produtos</span><h2>O que está no ar</h2></div><Button className="small-action"><Upload size={15} /> Novo produto</Button></div><div className="product-row"><div className="row-art coral"><Video size={20} /></div><div><strong>Conteúdo que vende</strong><span>Mini-curso · Exemplo</span></div><b>R$ 1.764</b><ArrowUpRight size={17} /></div><div className="product-row"><div className="row-art blue"><FileText size={20} /></div><div><strong>Kit de propostas freelance</strong><span>Template · Exemplo</span></div><b>R$ 1.076</b><ArrowUpRight size={17} /></div><Link href="/financeiro" className="full-panel-link">Abrir painel financeiro sandbox <ArrowRight size={15} /></Link></section><section className="dashboard-panel next-panel"><span className="next-icon"><Sparkles size={19} /></span><span className="section-kicker">Próximo passo</span><h2>Crie seu primeiro cupom</h2><p>Ofertas pontuais ajudam você a transformar interesse em decisão.</p><Button className="small-action">Criar cupom <ArrowRight size={15} /></Button><div className="progress-line"><span /></div><small>1 de 4 recursos Pro explorados</small></section></div></main></div>;
}

function AccessState({ title, copy }: { title: string; copy: string }) {
  return <div className="site-shell"><Header /><main className="access-page"><div className="access-card"><div className="access-lock"><LockKeyhole size={24} /></div><span className="section-kicker">Verificando acesso</span><h1>{title}</h1><p>{copy}</p></div></main></div>;
}

function paymentLabel(status: string) {
  if (status === "paid" || status === "succeeded") return "Confirmado";
  if (status === "failed") return "Falhou";
  return "Em processamento";
}

function connectStatusLabel(status: string) {
  if (status === "payouts_enabled") return "Recebimentos habilitados";
  if (status === "charges_enabled") return "Pronto para cobranças";
  if (status === "requirements_pending") return "Dados em verificação";
  if (status === "in_progress") return "Cadastro em andamento";
  return "Não iniciado";
}

export function Payments() {
  const auth = useAuth();
  const history = trpc.payments.history.useQuery(undefined, { enabled: auth.isAuthenticated });
  if (auth.loading) return <AccessState title="Abrindo seus pagamentos." copy="Um instante enquanto confirmamos sua sessão." />;
  if (!auth.isAuthenticated) return <div className="site-shell"><Header /><main className="access-page"><div className="access-card"><div className="access-lock"><CreditCard size={24} /></div><span className="section-kicker">Histórico protegido</span><h1>Entre para ver suas cobranças.</h1><p>O histórico de pagamentos fica associado à sua conta Vendedora.</p><div className="access-actions"><Button className="primary-cta" onClick={() => startLogin()}>Entrar na Vendedora <ArrowRight size={17} /></Button><Link href="/premium" className="text-link">Conhecer o Pro <ArrowRight size={16} /></Link></div></div></main></div>;
  return <div className="site-shell"><Header /><main className="payments-page"><div className="payments-heading"><div><span className="section-kicker">Conta Vendedora</span><h1>Histórico de pagamentos.</h1><p>Veja o status das assinaturas e cobranças da Vendedora Pro.</p></div><Link href="/painel" className="text-link">Voltar ao painel <ArrowRight size={16} /></Link></div><section className="payments-card"><div className="payments-card-heading"><div><CreditCard size={19} /><h2>Suas cobranças</h2></div><span>Até 25 registros</span></div>{history.isLoading ? <div className="payments-empty">Carregando seu histórico...</div> : history.data?.length ? <div className="payment-list">{history.data.map((payment) => <div className="payment-item" key={payment.stripeCheckoutSessionId}><div className="payment-item-icon"><CheckCircle2 size={18} /></div><div className="payment-item-main"><strong>{payment.itemName}</strong><span>{new Date(payment.createdAt).toLocaleDateString("pt-BR")} · {payment.currency.toUpperCase()}</span></div><div className="payment-item-amount"><strong>{(payment.amount / 100).toLocaleString("pt-BR", { style: "currency", currency: payment.currency.toUpperCase() })}</strong><span className={`payment-status ${payment.status}`}>{paymentLabel(payment.status)}</span></div></div>)}</div> : <div className="payments-empty"><CreditCard size={25} /><strong>Nenhum pagamento encontrado.</strong><span>Quando você iniciar uma assinatura, a confirmação aparecerá aqui.</span><Link href="/premium" className="text-link">Conhecer a Vendedora Pro <ArrowRight size={16} /></Link></div>}</section></main></div>;
}

export function Finance() {
  const auth = useAuth();
  const dashboard = trpc.marketplace.dashboard.useQuery(undefined, { enabled: auth.isAuthenticated });
  const connectStatus = trpc.connect.status.useQuery(undefined, { enabled: auth.isAuthenticated });
  const startOnboarding = trpc.connect.startOnboarding.useMutation({
    onSuccess: ({ url }) => {
      toast.success("Abrindo o cadastro seguro da Stripe em uma nova página.");
      window.location.assign(url);
    },
    onError: (error) => toast.error(error.message || "Não foi possível iniciar o cadastro na Stripe."),
  });
  const refreshStatus = trpc.connect.refreshStatus.useMutation({
    onSuccess: () => {
      void connectStatus.refetch();
      toast.success("Status do cadastro atualizado.");
    },
    onError: (error) => toast.error(error.message || "Não foi possível atualizar o status na Stripe."),
  });
  const returnedFromConnect = new URLSearchParams(window.location.search).get("connect") === "return";

  useEffect(() => {
    if (!auth.isAuthenticated || !returnedFromConnect || refreshStatus.isPending) return;
    window.history.replaceState({}, "", "/financeiro");
    refreshStatus.mutate(undefined);
  }, [auth.isAuthenticated, returnedFromConnect]);

  if (auth.loading) return <AccessState title="Abrindo o painel financeiro." copy="Um instante enquanto confirmamos sua sessão." />;
  if (!auth.isAuthenticated) return <div className="site-shell"><Header /><main className="access-page"><div className="access-card"><div className="access-lock"><CreditCard size={24} /></div><span className="section-kicker">Painel protegido</span><h1>Entre para acompanhar o sandbox.</h1><p>Os pedidos e estados de pagamento ficam associados à sua conta Vendedora.</p><div className="access-actions"><Button className="primary-cta" onClick={() => startLogin()}>Entrar na Vendedora <ArrowRight size={17} /></Button><Link href="/explorar" className="text-link">Voltar ao catálogo <ArrowRight size={16} /></Link></div></div></main></div>;
  const totals = dashboard.data?.totals;
  const connect = connectStatus.data;
  const onboardingButtonLabel = !connect?.hasAccount
    ? "Cadastrar dados de recebimento na Stripe"
    : connect.payoutsEnabled
      ? "Abrir configurações na Stripe"
      : "Continuar cadastro na Stripe";
  const connectBusy = startOnboarding.isPending || refreshStatus.isPending;
  const money = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  return <div className="site-shell"><Header /><main className="payments-page">
    <div className="payments-heading"><div><span className="section-kicker">Sandbox Stripe</span><h1>Painel financeiro.</h1><p>Pedidos só ficam confirmados depois de um webhook Stripe assinado.</p></div><Link href="/explorar" className="text-link">Testar outro produto <ArrowRight size={16} /></Link></div>
    <div className="dashboard-demo-note"><ShieldCheck size={15} /> Nenhum dado de cartão é armazenado. Use somente dados de teste oficiais da Stripe.</div>
    <section className="connect-card" aria-labelledby="connect-heading">
      <div className="connect-card-icon"><Landmark size={21} /></div>
      <div className="connect-card-copy"><span className="section-kicker">Recebimentos na Stripe</span><h2 id="connect-heading">Cadastre seus dados de recebimento com segurança.</h2><p>A Stripe coleta e verifica os dados bancários dentro do onboarding Express. A Vendedora guarda apenas o identificador da conta e o status — nunca a chave Pix ou os dados bancários.</p><div className="connect-disclosure"><ShieldCheck size={14} /> No sandbox não existe dinheiro real nem chave Pix real. Este fluxo prepara a conta para uma futura operação live.</div></div>
      <div className="connect-card-action"><span className={`connect-status ${connect?.onboardingStatus || "not_started"}`}>{connectStatusLabel(connect?.onboardingStatus || "not_started")}</span><Button className="primary-cta" onClick={() => startOnboarding.mutate(undefined)} disabled={connectBusy || connectStatus.isLoading}>{connectBusy ? <><RefreshCcw size={15} className="spin" /> Atualizando...</> : <>{onboardingButtonLabel} <ArrowRight size={16} /></>}</Button></div>
      <div className="connect-checks"><span className={connect?.detailsSubmitted ? "done" : ""}><CheckCircle2 size={15} /> Dados enviados</span><span className={connect?.chargesEnabled ? "done" : ""}><CheckCircle2 size={15} /> Cobranças habilitadas</span><span className={connect?.payoutsEnabled ? "done" : ""}><CheckCircle2 size={15} /> Payouts habilitados</span></div>
    </section>
    <div className="dashboard-stats"><div><span>Pagos confirmados</span><strong>{money(totals?.paid || 0)}</strong><small>{totals?.paidCount || 0} pedidos pagos</small></div><div><span>Aguardando confirmação</span><strong>{money(totals?.pending || 0)}</strong><small>Pix pode permanecer pendente</small></div><div><span>Métodos testados</span><strong>{(totals?.pixCount || 0) + (totals?.cardCount || 0)}</strong><small>{totals?.pixCount || 0} Pix · {totals?.cardCount || 0} cartão</small></div></div>
    <section className="payments-card"><div className="payments-card-heading"><div><CreditCard size={19} /><h2>Pedidos do sandbox</h2></div><span>{auth.user?.role === "admin" ? "Visão da plataforma" : "Sua conta"}</span></div>{dashboard.isLoading ? <div className="payments-empty">Carregando pedidos...</div> : dashboard.data?.orders.length ? <div className="payment-list">{dashboard.data.orders.map((order) => <div className="payment-item" key={order.stripeCheckoutSessionId}><div className="payment-item-icon">{order.paymentMethod === "pix" ? <Sparkles size={18} /> : <CheckCircle2 size={18} />}</div><div className="payment-item-main"><strong>{order.productTitle}</strong><span>{order.sellerName} · {new Date(order.createdAt).toLocaleDateString("pt-BR")} · {order.paymentMethod === "unknown" ? "método ainda não identificado" : order.paymentMethod.toUpperCase()}</span></div><div className="payment-item-amount"><strong>{money(order.amount)}</strong><span className={`payment-status ${order.status}`}>{paymentLabel(order.status)}</span></div></div>)}</div> : <div className="payments-empty"><CreditCard size={25} /><strong>Nenhum pedido sandbox ainda.</strong><span>Abra um produto, entre na conta e escolha cartão ou Pix no Checkout da Stripe.</span><Link href="/explorar" className="text-link">Explorar produtos <ArrowRight size={16} /></Link></div>}</section>
  </main></div>;
}

export function About() {
  return <div className="site-shell"><Header /><main className="about-page"><div className="about-stamp"><Star size={22} fill="currentColor" /><span>VENDEDORA<br />DESDE 2026</span></div><div className="about-copy"><span className="section-kicker">Por que existimos</span><h1>Ideias boas<br /><em>merecem circular.</em></h1><p>A Vendedora nasceu para tornar mais simples transformar experiência em produto — e encontrar conhecimento útil sem perder tempo em promessas vazias. Estamos construindo a primeira versão com transparência, ouvindo criadores e compradores desde o início.</p><Link href="/explorar"><Button size="lg" className="primary-cta">Explorar a plataforma <ArrowRight size={18} /></Button></Link></div></main><SiteFooter /></div>;
}

type InfoKind = "terms" | "privacy" | "refund" | "help";
const infoContent: Record<InfoKind, { kicker: string; title: string; intro: string; sections: Array<{ heading: string; body: string }> }> = {
  terms: {
    kicker: "Transparência primeiro",
    title: "Termos de uso.",
    intro: "Esta página apresenta as regras gerais do MVP Vendedora. Ela não substitui uma revisão jurídica antes da abertura comercial da plataforma.",
    sections: [
      { heading: "O que a Vendedora oferece", body: "A Vendedora está em fase de validação e apresenta uma vitrine demonstrativa de produtos digitais. O checkout atual é exclusivamente sandbox: usa dados de teste da Stripe, não movimenta dinheiro real e não entrega os produtos." },
      { heading: "Conta e uso responsável", body: "Ao entrar, você deve manter seus dados de acesso sob sua responsabilidade e usar a plataforma de forma lícita, respeitosa e sem tentar explorar falhas ou enviar conteúdo malicioso." },
      { heading: "Próxima fase comercial", body: "Antes de habilitar vendas reais, publicação aberta, repasses e entrega de arquivos, estes termos serão ampliados com regras de vendedores, compradores, comissões, cancelamentos e moderação." },
    ],
  },
  privacy: {
    kicker: "Cuidado com seus dados",
    title: "Privacidade.",
    intro: "Explicamos de forma simples quais dados entram nesta primeira versão e para que eles são usados.",
    sections: [
      { heading: "Dados coletados", body: "O login pode fornecer nome, e-mail e identificador da conta. O formulário para criadores coleta nome, e-mail e categoria de conteúdo para formar a primeira lista de interessados." },
      { heading: "Como usamos os dados", body: "Usamos esses dados para autenticar, responder a solicitações, acompanhar interesse de criadores e manter o histórico da assinatura Pro. Não armazenamos dados de cartão; o checkout é processado pela Stripe." },
      { heading: "Controle e transparência", body: "O catálogo desta fase é demonstrativo e não usa avaliações ou números de alunos como prova social real. Quando a operação comercial abrir, esta política será atualizada com retenção, direitos do titular e canais de atendimento." },
    ],
  },
  refund: {
    kicker: "Antes de comprar",
    title: "Reembolso.",
    intro: "O checkout de produtos está ativo apenas em sandbox. Os testes não movimentam dinheiro real e não geram entrega de produto.",
    sections: [
      { heading: "Assinatura Vendedora Pro", body: "A assinatura Pro usa checkout da Stripe e seu status é confirmado por webhook. Em caso de cobrança, cancelamento ou dúvida sobre uma transação, consulte o comprovante do checkout e solicite suporte pelo canal comercial que será informado na abertura pública." },
      { heading: "Produtos digitais", body: "O teste de cartão ou Pix registra o status recebido por webhook, mas não libera arquivo ou área do aluno. Quando a operação real for liberada, cada oferta terá regras de cancelamento e reembolso visíveis antes do pagamento." },
      { heading: "Sem promessas escondidas", body: "Se uma página não disser claramente que a compra está disponível, considere o conteúdo apenas uma demonstração e não envie dados de pagamento." },
    ],
  },
  help: {
    kicker: "Orientação rápida",
    title: "Central de ajuda.",
    intro: "As respostas abaixo refletem exatamente o que já funciona e o que ainda está em construção.",
    sections: [
      { heading: "Posso testar um produto agora?", body: "Sim, no sandbox. Abra um dos quatro produtos, entre na conta e use dados de teste da Stripe para simular cartão ou Pix. O webhook atualiza o painel financeiro, mas não há entrega real." },
      { heading: "Como publico meu curso ou material?", body: "Na primeira fase, entre em Para criadores e preencha o formulário de interesse. O cadastro é salvo para a abertura da turma inicial de criadores." },
      { heading: "O que é a Vendedora Pro?", body: "É a assinatura para criadores, com checkout Stripe mensal ou anual. O painel só é liberado após a confirmação do webhook; métricas mostradas no painel atual são demonstrações." },
      { heading: "Onde encontro termos e privacidade?", body: "Use os links no rodapé desta página. Eles também ficam disponíveis no rodapé da home, catálogo, página de venda e página Pro." },
    ],
  },
};

function InfoPage({ kind }: { kind: InfoKind }) {
  const content = infoContent[kind];
  return <div className="site-shell"><Header /><main className="info-page"><div className="info-heading"><span className="section-kicker">{content.kicker}</span><h1>{content.title}</h1><p>{content.intro}</p></div><div className="info-sections">{content.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></section>)}</div><div className="info-related"><span>Também pode ajudar</span><Link href="/ajuda">Central de ajuda <ArrowRight size={15} /></Link><Link href="/vender">Quero vender <ArrowRight size={15} /></Link></div></main><SiteFooter /></div>;
}

export function Terms() { return <InfoPage kind="terms" />; }
export function Privacy() { return <InfoPage kind="privacy" />; }
export function Refund() { return <InfoPage kind="refund" />; }
export function Help() { return <InfoPage kind="help" />; }

export default Home;
