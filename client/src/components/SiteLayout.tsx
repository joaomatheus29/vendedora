import { Link } from "wouter";
import { ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { toast } from "sonner";

function AccountActions() {
  const { isAuthenticated, loading, logout } = useAuth();
  if (loading) return null;
  if (!isAuthenticated)
    return (
      <Button
        variant="ghost"
        className="login-button"
        onClick={() => startLogin()}
      >
        Entrar
      </Button>
    );
  return (
    <>
      <Link href="/painel" className="login-button account-link">
        Meu painel
      </Link>
      <Button
        variant="ghost"
        className="login-button"
        onClick={() =>
          logout().catch(() =>
            toast.error("Não foi possível sair. Tente de novo.")
          )
        }
      >
        Sair
      </Button>
    </>
  );
}

export function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Vendedora início">
          <span className="brand-mark">
            <Star size={14} fill="currentColor" />
          </span>
          vendedora
        </Link>
        <nav className="desktop-nav" aria-label="Navegação principal">
          <Link href="/explorar">Explorar</Link>
          <a href="/#como-funciona">Como funciona</a>
          <Link href="/vender">Para criadores</Link>
          <Link href="/premium" className="premium-nav">
            Premium
          </Link>
        </nav>
        <div className="header-actions">
          <AccountActions />
          <Link href="/vender">
            <Button className="header-cta">
              Quero vender <ArrowRight size={16} />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <Star size={14} fill="currentColor" />
          </span>
          vendedora
        </Link>
        <p>
          Conhecimento que encontra
          <br />a pessoa certa.
        </p>
      </div>
      <div className="footer-links">
        <div>
          <strong>Descobrir</strong>
          <a href="/#explorar">Produtos</a>
          <a href="/#como-funciona">Como funciona</a>
          <Link href="/premium">Plano Pro</Link>
        </div>
        <div>
          <strong>Criar</strong>
          <Link href="/vender">Venda na Vendedora</Link>
          <Link href="/ajuda">Central de ajuda</Link>
        </div>
        <div>
          <strong>Vendedora</strong>
          <Link href="/sobre">Sobre nós</Link>
          <Link href="/termos">Termos</Link>
          <Link href="/privacidade">Privacidade</Link>
          <Link href="/reembolso">Reembolso</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Vendedora</span>
        <span>Produzido por João Matheus</span>
        <span>Feito para quem faz acontecer.</span>
      </div>
    </footer>
  );
}
