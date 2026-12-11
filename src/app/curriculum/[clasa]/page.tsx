import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type Capitol, capitole, esteCapitolCopii, getCapitol, hrefModul, ICOANE_SUBLECTIE, numeClasa, numeClasaScurt, radacinaClasa, numeClasaInText } from "@/lib/curriculum";
import { ETICHETE_ACCES, nivelAccesLectii } from "@/lib/acces";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { metadatePagina } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import { cursClasa } from "@/lib/dateStructurate";
import IconitaPas from "@/components/IconitaPas";

type Params = { clasa: string };

export function generateStaticParams() {
  return capitole.map((c) => ({ clasa: c.clasa }));
}

function descriereClasa(capitol: Capitol): string {
  return esteCapitolCopii(capitol.clasa)
    ? `${capitol.module.length} module de Python pentru copii (${numeClasaScurt(capitol.clasa)}), gratuite, direct în browser.`
    : `${capitol.module.length} module de Informatică (Python) pentru ${numeClasaInText(capitol.clasa)}, organizate pe pași.`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { clasa } = await params;
  const capitol = getCapitol(clasa);
  if (!capitol) return {};

  return metadatePagina({
    titlu: esteCapitolCopii(capitol.clasa) ? capitol.titlu : `${numeClasa(capitol.clasa)}: ${capitol.titlu}`,
    descriere: descriereClasa(capitol),
    cale: `/curriculum/${capitol.clasa}`,
  });
}

export default async function CapitolPage({ params }: { params: Promise<Params> }) {
  const { clasa } = await params;
  const capitol = getCapitol(clasa);

  if (!capitol) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <JsonLd date={cursClasa(capitol, descriereClasa(capitol))} />
      <BreadcrumbJsonLd
        firimituri={[
          radacinaClasa(capitol.clasa),
          { nume: numeClasa(capitol.clasa) },
        ]}
      />
      <nav className="text-sm text-muted">
        <Link href={radacinaClasa(capitol.clasa).cale} className="hover:text-brand">
          {radacinaClasa(capitol.clasa).nume}
        </Link>
        <span className="mx-2">/</span>
        <span>{numeClasa(capitol.clasa)}</span>
      </nav>

      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-brand">
        Capitolul {capitol.numar}
      </p>
      <h1 className="mt-1 text-3xl font-extrabold text-foreground sm:text-4xl">
        {capitol.titlu}
      </h1>
      <p className="mt-2 text-sm text-muted">
        {numeClasa(capitol.clasa)} · {capitol.module.length} module · câte 6 pași fiecare
      </p>

      {capitol.clasa === "IX" && (
        <p className="mt-3 text-xs text-muted">
          Modulele urmează noua programă de Informatică pentru clasa a IX-a (specializarea matematică-informatică),
          aplicată din anul școlar 2026–2027. Pentru context, vezi{" "}
          <Link href="/blog/schimbari-bacalaureat-informatica-python-2030" className="font-semibold text-brand hover:underline">
            articolul despre schimbările la Informatică
          </Link>
          .
        </p>
      )}

      <IncepeClasa capitol={capitol} />

      <nav aria-label={esteCapitolCopii(capitol.clasa) ? "Alte vârste" : "Alte clase"} className="mt-6 flex flex-wrap gap-2">
        {capitole
          .filter((c) => esteCapitolCopii(c.clasa) === esteCapitolCopii(capitol.clasa))
          .map((c) => (
          <Link
            key={c.clasa}
            href={`/curriculum/${c.clasa}`}
            aria-current={c.clasa === capitol.clasa ? "page" : undefined}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              c.clasa === capitol.clasa
                ? "bg-brand text-white"
                : "border border-border bg-white text-foreground/70 hover:text-brand"
            }`}
          >
            {numeClasaScurt(c.clasa)}
          </Link>
        ))}
      </nav>

      <ol className="mt-8 space-y-3">
        {capitol.module.map((m) => (
          <li key={m.cod}>
            <Link
              href={hrefModul(m)}
              className="group flex items-start gap-4 rounded-2xl border border-border bg-white p-4 shadow-sm transition hover:border-brand/40 hover:shadow-md"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-sm font-bold text-brand-dark">
                {m.numar}
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-foreground">{m.titlu}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${ETICHETE_ACCES[nivelAccesLectii(m)].clasa}`}
                    title={ETICHETE_ACCES[nivelAccesLectii(m)].explicatie}
                  >
                    {ETICHETE_ACCES[nivelAccesLectii(m)].text}
                  </span>
                </span>
                <span className="mt-1 flex flex-wrap gap-1.5">
                  {m.sublectii.map((s) => (
                    <span
                      key={s.cod}
                      className="rounded-full bg-surface px-2 py-0.5 text-[11px] text-muted"
                      title={s.titlu}
                    >
                      <IconitaPas tip={s.tip} className="mr-1 inline h-3.5 w-3.5 align-[-2px] text-[#306998]" />
                      {s.titlu}
                    </span>
                  ))}
                </span>
              </span>

              <span
                className="self-center text-brand opacity-0 transition group-hover:opacity-100"
                aria-hidden="true"
              >
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * Pentru vizitatorii veniți din Google direct pe pagina clasei: un buton spre
 * primul pas și, pe scurt, ce e gratuit — înainte de lista lungă de module.
 */
function IncepeClasa({ capitol }: { capitol: Capitol }) {
  const primul = capitol.module[0];
  const primulPas = primul?.sublectii[0];
  if (!primul || !primulPas) return null;
  const nivel = nivelAccesLectii(primul);
  if (nivel === "abonament") return null;

  const numara = (n: string) => capitol.module.filter((m) => nivelAccesLectii(m) === n).length;
  const gratuite = numara("gratuit");
  const deschise = numara("deschis");
  const cuAbonament = numara("abonament");
  const parti = [
    gratuite && `${gratuite} ${gratuite === 1 ? "modul gratuit" : "module gratuite"}`,
    deschise && `${deschise} cu acces deschis`,
    cuAbonament && `${cuAbonament} cu abonament (probă gratuită de 7 zile)`,
  ].filter(Boolean);

  return (
    <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-foreground/80">
        {cuAbonament === 0 ? (
          <>Toate cele {capitol.module.length} module sunt gratuite, fără cont și fără card.</>
        ) : (
          <>
            {parti.join(" · ")}.{" "}
            <Link href="/preturi" className="font-semibold text-brand underline underline-offset-2">
              Vezi ce include
            </Link>
          </>
        )}
      </p>
      <Link
        href={`${hrefModul(primul)}/${primulPas.cod}`}
        data-eveniment="cta_incepe_gratuit"
        data-ev-loc={`clasa_${capitol.clasa}`}
        className="shrink-0 rounded-xl bg-amber-400 px-5 py-3 text-center text-sm font-black text-slate-950 shadow-xs transition hover:bg-amber-500 active:scale-95"
      >
        Începe modulul 1{nivel === "gratuit" ? " — gratuit" : ""} →
      </Link>
    </div>
  );
}
