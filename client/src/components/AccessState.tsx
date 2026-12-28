import { LockKeyhole } from "lucide-react";
import { Header } from "@/components/SiteLayout";

export function AccessState({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="site-shell">
      <Header />
      <main className="access-page">
        <div className="access-card">
          <div className="access-lock">
            <LockKeyhole size={24} />
          </div>
          <span className="section-kicker">Verificando acesso</span>
          <h1>{title}</h1>
          <p>{copy}</p>
        </div>
      </main>
    </div>
  );
}
