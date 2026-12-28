import { cn } from "@/lib/utils";
import { Heart } from "lucide-react";
import { useState } from "react";

const storageKey = (slug: string) => `vendedora:favorite:${slug}`;

export function FavoriteButton({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const [saved, setSaved] = useState(
    () => localStorage.getItem(storageKey(slug)) === "true"
  );

  const toggle = () => {
    localStorage.setItem(storageKey(slug), String(!saved));
    setSaved(!saved);
  };

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Salvar ${title}`}
      onClick={toggle}
      className="flex size-11 shrink-0 items-center justify-center hover:text-primary"
    >
      <Heart className={cn("size-5", saved && "fill-primary text-primary")} />
    </button>
  );
}
