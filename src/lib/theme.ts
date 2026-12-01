import type { Phase } from "@/data/types";

/** Classes estáticas por cor de etapa (o Tailwind precisa das strings completas). */
export const phaseTheme: Record<
  Phase["color"],
  { text: string; solid: string; soft: string; border: string; line: string; bar: string }
> = {
  // As chaves continuam as de roadmap.ts; as cores seguem a paleta do portfólio.
  violet: {
    text: "text-purple-soft",
    solid: "bg-purple text-white",
    soft: "bg-purple/10",
    border: "border-purple/40",
    line: "bg-purple/40",
    bar: "bg-purple-soft",
  },
  teal: {
    text: "text-blue",
    solid: "bg-blue text-background",
    soft: "bg-blue/8",
    border: "border-blue/35",
    line: "bg-blue/35",
    bar: "bg-blue",
  },
  // Rosa fica reservado para "agora" e ações; a Etapa 3 usa o âmbar de fato.
  amber: {
    text: "text-amber",
    solid: "bg-amber text-background",
    soft: "bg-amber/8",
    border: "border-amber/35",
    line: "bg-amber/35",
    bar: "bg-amber",
  },
  green: {
    text: "text-green",
    solid: "bg-green text-background",
    soft: "bg-green/8",
    border: "border-green/35",
    line: "bg-green/35",
    bar: "bg-green",
  },
};

export function sourceOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
