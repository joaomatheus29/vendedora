import type { ProductSlug } from "@shared/products";
import {
  FileText,
  GraduationCap,
  Video,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";

type ProductDesign = {
  color: string;
  icon: LucideIcon;
  videoTitle: string;
  badge?: string;
};

export const PRODUCT_DESIGN: Record<ProductSlug, ProductDesign> = {
  "conteudo-que-vende": {
    color: "coral",
    icon: Video,
    videoTitle: "Como transformar uma ideia em conteúdo",
    badge: "Mais procurado",
  },
  "kit-de-propostas-freelance": {
    color: "blue",
    icon: FileText,
    videoTitle: "A estrutura de uma proposta que explica valor",
  },
  "ia-para-a-rotina-real": {
    color: "yellow",
    icon: WandSparkles,
    videoTitle: "O primeiro fluxo de IA para a rotina",
  },
  "ingles-para-reunioes": {
    color: "green",
    icon: GraduationCap,
    videoTitle: "Frases essenciais para abrir uma reunião",
  },
};
