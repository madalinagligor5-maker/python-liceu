import { CircleCheck, Eye, Handshake, Lightbulb, RotateCcw, Target, type LucideIcon } from "lucide-react";
import type { TipSublectie } from "@/lib/curriculum";

/** Iconița fiecărui tip de pas din lecție (în locul emoji-urilor). */
const ICONITE: Record<TipSublectie, LucideIcon> = {
  recapitulare: RotateCcw,
  concept: Lightbulb,
  prezice: Eye,
  ghidat: Handshake,
  independent: Target,
  verificare: CircleCheck,
};

export default function IconitaPas({ tip, className = "h-5 w-5" }: { tip: TipSublectie; className?: string }) {
  const Iconita = ICONITE[tip];
  return <Iconita aria-hidden="true" className={className} strokeWidth={2} />;
}
