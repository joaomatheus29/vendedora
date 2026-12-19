import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock3,
  Compass,
  FileText,
  Filter,
  GraduationCap,
  Heart,
  LayoutGrid,
  Play,
  Search,
  Sparkles,
  Star,
  Users,
  Video,
  WandSparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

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
          <Link href="/vender">Para criadores</Link>
        </nav>
        <div className="header-actions"><Button variant="ghost" className="login-button">Entrar</Button><Link href="/vender"><Button className="header-cta">Quero vender <ArrowRight size={16} /></Button></Link></div>
      </div>
    </header>
  );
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
    <footer className="site-footer"><div className="footer-brand"><Link href="/" className="brand"><span className="brand-mark"><Star size={14} fill="currentColor" /></span>vendedora</Link><p>Conhecimento que encontra<br />a pessoa certa.</p></div><div className="footer-links"><div><strong>Descobrir</strong><a href="#explorar">Produtos</a><a href="#como-funciona">Como funciona</a></div><div><strong>Criar</strong><Link href="/vender">Venda na Vendedora</Link><a href="#">Central de ajuda</a></div><div><strong>Vendedora</strong><Link href="/sobre">Sobre nós</Link><a href="#">Termos e privacidade</a></div></div><div className="footer-bottom"><span>© 2026 Vendedora</span><span>Produzido por João Matheus</span><span>Feito para quem faz acontecer.</span></div></footer>
  </div>;
}

export function Explore() {
  return <div className="site-shell"><Header /><main className="inner-page"><div className="page-heading"><span className="section-kicker">Catálogo aberto</span><h1>Encontre seu<br /><em>próximo avanço.</em></h1><p>Produtos digitais práticos para aprender uma habilidade, resolver um problema ou começar algo novo.</p></div><ExploreSection /></main></div>;
}

export function Sell() {
  const [submitted, setSubmitted] = useState(false);
  return <div className="site-shell"><Header /><main className="sell-page"><div className="sell-copy"><span className="section-kicker">Para criadores</span><h1>O que você sabe<br /><em>pode ir mais longe.</em></h1><p>Na Vendedora, você publica seu curso, aula ou material e encontra pessoas que realmente querem aprender com você.</p><div className="sell-points"><span><Check size={16} /> Publique no seu ritmo</span><span><Check size={16} /> Alcance novos alunos</span><span><Check size={16} /> Cresça com seu conhecimento</span></div></div><div className="interest-card"><span className="interest-icon"><WandSparkles size={22} /></span><h2>Seja um dos primeiros.</h2><p>Estamos abrindo a plataforma para um grupo pequeno de criadores. Deixe seu contato e conte o que você quer ensinar.</p>{submitted ? <div className="success-state"><Check size={24} /><strong>Recebemos seu interesse.</strong><span>Vamos avisar quando a primeira turma de criadores abrir.</span></div> : <form onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}><input required type="text" placeholder="Seu nome" aria-label="Seu nome" /><input required type="email" placeholder="Seu melhor e-mail" aria-label="Seu melhor e-mail" /><select defaultValue="" required aria-label="O que você quer vender"><option value="" disabled>O que você quer vender?</option><option>Curso ou minicurso</option><option>Aulas ao vivo</option><option>Ebook ou material</option><option>Templates e ferramentas</option></select><Button type="submit" className="full-button">Quero vender na Vendedora <ArrowRight size={17} /></Button><small>Sem spam. Só novidades importantes sobre o lançamento.</small></form>}</div></main></div>;
}

export function About() {
  return <div className="site-shell"><Header /><main className="about-page"><div className="about-stamp"><Star size={22} fill="currentColor" /><span>VENDORA<br />DESDE 2026</span></div><div className="about-copy"><span className="section-kicker">Por que existimos</span><h1>Ideias boas<br /><em>merecem circular.</em></h1><p>A Vendedora nasceu para tornar mais simples transformar experiência em produto — e encontrar conhecimento útil sem perder tempo em promessas vazias.</p><Link href="/explorar"><Button size="lg" className="primary-cta">Explorar a plataforma <ArrowRight size={18} /></Button></Link></div></main></div>;
}

export default Home;
