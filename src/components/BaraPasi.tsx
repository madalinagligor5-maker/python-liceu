import Link from "next/link";
import IconitaPas from "@/components/IconitaPas";
import type { TipSublectie } from "@/lib/curriculum";

export type PasBara = { href: string; titlu: string; tip: TipSublectie };

/**
 * Bara laterală a unei lecții (doar pe ecrane late): toți pașii modulului,
 * cu pasul curent evidențiat, și legătura înapoi la modul. Pe telefon,
 * pagina păstrează indicatorul compact de deasupra lecției.
 */
export default function BaraPasi({
  pasi,
  indexCurent,
  modul,
}: {
  pasi: PasBara[];
  indexCurent: number;
  modul: { titlu: string; href: string; eticheta: string };
}) {
  return (
    <aside className="hidden lg:block">
      <nav aria-label="Pașii lecției" className="sticky top-24">
        <Link href={modul.href} className="block text-xs font-semibold uppercase tracking-wide text-brand hover:underline">
          {modul.eticheta}
        </Link>
        <p className="mt-1 text-sm font-bold leading-snug text-foreground">{modul.titlu}</p>
        <ol className="mt-4 space-y-1">
          {pasi.map((p, i) => {
            const curent = i === indexCurent;
            return (
              <li key={p.href}>
                <Link
                  href={p.href}
                  aria-current={curent ? "step" : undefined}
                  className={`flex items-start gap-2.5 rounded-xl px-2.5 py-2 text-sm transition ${
                    curent ? "bg-amber-100 font-bold text-slate-950" : "text-foreground/75 hover:bg-white hover:text-foreground"
                  }`}
                >
                  <IconitaPas tip={p.tip} className={`mt-0.5 h-4 w-4 shrink-0 ${curent ? "text-[#172033]" : "text-[#306998]"}`} />
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold text-foreground/55">Pasul {i + 1}</span>
                    {p.titlu}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
    </aside>
  );
}
