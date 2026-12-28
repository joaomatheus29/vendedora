import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { useEffect, type ReactNode } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

const NAV_LINKS = [
  { href: "/explorar", label: "Catálogo" },
  { href: "/vender", label: "Quero vender" },
  { href: "/premium", label: "Plano Pro" },
];

const FOOTER_LINKS = [
  { href: "/sobre", label: "Sobre" },
  { href: "/ajuda", label: "Ajuda" },
  { href: "/termos", label: "Termos" },
  { href: "/privacidade", label: "Privacidade" },
  { href: "/reembolso", label: "Reembolso" },
];

function AccountMenu() {
  const { isAuthenticated, loading, logout } = useAuth();

  if (loading) return null;
  if (!isAuthenticated) {
    return (
      <button
        type="button"
        className="font-semibold hover:text-primary"
        onClick={() => startLogin()}
      >
        Entrar
      </button>
    );
  }
  return (
    <>
      <Link href="/painel" className="font-semibold hover:text-primary">
        Meu painel
      </Link>
      <button
        type="button"
        className="text-muted-foreground hover:text-primary"
        onClick={() =>
          logout().catch(() =>
            toast.error("Não foi possível sair. Tente de novo.")
          )
        }
      >
        Sair
      </button>
    </>
  );
}

function Header() {
  return (
    <header className="border-b">
      <div className="shell flex flex-wrap items-center gap-x-4 py-4 md:gap-x-10">
        <Link
          href="/"
          className="text-2xl font-extrabold tracking-tight text-primary"
        >
          vendedora
        </Link>
        <nav
          aria-label="Principal"
          className="order-last flex w-full gap-6 pt-3 text-[0.9375rem] md:order-none md:w-auto md:pt-0"
        >
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={active =>
                active
                  ? "underline decoration-primary decoration-2 underline-offset-8"
                  : "hover:text-primary"
              }
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-4 text-[0.9375rem]">
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-24 border-t">
      <div className="shell flex flex-col gap-4 py-8 text-sm text-muted-foreground md:flex-row md:items-center">
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6 gap-y-2">
          {FOOTER_LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className="hover:text-primary">
              {label}
            </Link>
          ))}
        </nav>
        <p className="md:ml-auto">
          © 2026 Vendedora. Produzido por João Matheus.
        </p>
      </div>
    </footer>
  );
}

export function SiteLayout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    document.title = `${title} | Vendedora`;
  }, [title]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="shell flex-1 pt-10 md:pt-14">{children}</main>
      <Footer />
    </div>
  );
}

export function PageHeading({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl md:text-4xl">{title}</h1>
      {children && (
        <div className="mt-4 text-lg leading-relaxed text-muted-foreground">
          {children}
        </div>
      )}
    </div>
  );
}
