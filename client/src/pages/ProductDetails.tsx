import { Link, useParams } from "wouter";
import { ArrowRight, Check, Search, Sparkles, Video } from "lucide-react";
import { PRODUCT_DESIGN } from "@/lib/productDesign";
import { formatMoney } from "@shared/money";
import { Header, SiteFooter } from "@/components/SiteLayout";
import { ProductCheckoutButton } from "@/components/CheckoutButton";
import { findProduct } from "@shared/products";

const DEMO_VIDEO_URL =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

export default function ProductDetails() {
  const { slug } = useParams();
  const product = findProduct(slug);
  if (!product)
    return (
      <div className="site-shell">
        <Header />
        <main className="access-page">
          <div className="access-card">
            <div className="access-lock">
              <Search size={24} />
            </div>
            <span className="section-kicker">Produto não encontrado</span>
            <h1>Essa página não existe.</h1>
            <p>Volte ao catálogo para escolher outro produto.</p>
            <Link href="/explorar" className="text-link">
              Voltar ao catálogo <ArrowRight size={16} />
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  const { icon: Icon, color, videoTitle } = PRODUCT_DESIGN[product.slug];
  return (
    <div className="site-shell">
      <Header />
      <main className="product-detail-page">
        <Link href="/explorar" className="back-link">
          <ArrowRight size={15} className="back-arrow" /> Voltar ao catálogo
        </Link>
        <div className="product-detail-grid">
          <div className={`product-detail-art ${color}`}>
            <span className="detail-demo-badge">
              <Sparkles size={14} /> Oferta em preparação
            </span>
            <div className="detail-art-icon">
              <Icon size={76} strokeWidth={1.25} />
            </div>
          </div>
          <article className="product-detail-copy">
            <span className="section-kicker">
              {product.category} · Mini-curso · {product.format}
            </span>
            <h1>{product.title}</h1>
            <p className="detail-creator">{`por ${product.sellerName}`}</p>
            <p className="detail-description">{product.description}</p>
            <div className="detail-price">
              <strong>{formatMoney(product.amount)}</strong>
              <span>preço de lançamento</span>
            </div>
            <div className="detail-notice">
              <strong>Área privada em preparação</strong>
              <span>
                A compra será liberada quando os vídeos reais e a área de aluno
                estiverem configurados. O acesso só será concedido após a
                confirmação do pagamento pelo webhook assinado da Stripe.
              </span>
            </div>
            <ProductCheckoutButton slug={product.slug} />
            <Link href="/vender" className="text-link">
              Quero publicar um curso real <ArrowRight size={16} />
            </Link>
          </article>
        </div>
        <section className="course-preview">
          <div className="course-preview-heading">
            <div>
              <span className="section-kicker">Aula em vídeo</span>
              <h2>{videoTitle}</h2>
            </div>
            <span className="course-video-badge">
              <Video size={14} /> Prévia · 01
            </span>
          </div>
          <video
            className="course-video"
            controls
            preload="metadata"
            playsInline
          >
            <source src={DEMO_VIDEO_URL} type="video/mp4" />
            Seu navegador não suporta vídeo HTML5.
          </video>
          <p className="course-video-caption">
            Vídeo demonstrativo para mostrar a experiência de uma aula dentro do
            curso.
          </p>
        </section>
        <section className="included-card">
          <span className="section-kicker">O que este curso inclui</span>
          <h2>Uma experiência clara do começo ao fim.</h2>
          <div className="included-grid">
            {product.includes.map(item => (
              <div key={item}>
                <Check size={17} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
