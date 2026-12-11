import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getModulCurs,
  getUnitatePentruModul,
  hrefModulCurs,
  toateModuleleCurs,
} from "@/lib/curs";
import {
  getSublectieContinutCurs,
  sublectieCursAnterioara,
  sublectieCursUrmatoare,
} from "@/lib/cursSublectii";
import BlocuriSublectie from "@/components/BlocuriSublectie";
import LectieContainer from "@/components/LectieContainer";
import BaraPasi from "@/components/BaraPasi";
import SublectieGate from "@/components/SublectieGate";
import MarcheazaPasDeschis from "@/components/MarcheazaPasDeschis";
import PythonEditor from "@/components/PythonEditor";
import { getUtilizatorCurent } from "@/lib/subscription";
import { areAccesPlatit } from "@/lib/accesPlatit";
import { getQuizSublectie } from "@/lib/quizSublectii";
import { getExercitiiSublectie } from "@/lib/exercitii";
import { NIVELE } from "@/lib/exercitii-tipuri";
import ScrollReveal from "@/components/ScrollReveal";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { metadatePagina } from "@/lib/seo";
import IconitaPas from "@/components/IconitaPas";
import { Lock, PencilLine } from "lucide-react";

type Params = { modulSlug: string; sublectieCod: string };

// Fără generateStaticParams: rută pur dinamică, generată la fiecare request
// (același motiv ca la /curriculum/[clasa]/[modulSlug]/[sublectieCod]).
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { modulSlug, sublectieCod } = await params;
  const modul = getModulCurs(modulSlug);
  const sublectieInfo = modul?.sublectii.find((s) => s.cod === sublectieCod);
  if (!modul || !sublectieInfo) return {};

  // Ca în curriculum: pagina indexabilă e modulul, pașii au noindex, follow
  // și canonical către modul.
  return metadatePagina({
    titlu: `${sublectieInfo.titlu} — ${modul.titlu}`,
    descriere: `Pasul „${sublectieInfo.titlu}” din modulul „${modul.titlu}”, Curs practic de Python: ${sublectieInfo.descriere}`,
    cale: `/curs-practic/${modul.slug}/${sublectieCod}`,
    canonical: `/curs-practic/${modul.slug}`,
    noindex: true,
  });
}

export default async function SublectieCursPage({ params }: { params: Promise<Params> }) {
  const { modulSlug, sublectieCod } = await params;
  const modul = getModulCurs(modulSlug);
  const unitate = modul ? getUnitatePentruModul(modul.cod) : undefined;

  if (!modul || !unitate) notFound();

  const sublectieInfo = modul.sublectii.find((s) => s.cod === sublectieCod);
  if (!sublectieInfo) notFound();


  const anterior = await sublectieCursAnterioara(sublectieCod);
  const urmatoarea = await sublectieCursUrmatoare(sublectieCod);

  const hrefSublectieAdiacenta = (s: { cod: string; module: string }) => {
    const modulTinta = toateModuleleCurs().find((m) => m.cod === s.module);
    return modulTinta
      ? `${hrefModulCurs(modulTinta)}/${s.cod}`
      : `/curs-practic/${modulSlug}/${s.cod}`;
  };

  const breadcrumbJsonLd = (
    <BreadcrumbJsonLd
      firimituri={[
        { nume: "Curs practic", cale: "/curs-practic" },
        { nume: modul.cod, cale: hrefModulCurs(modul) },
        { nume: sublectieCod },
      ]}
    />
  );

  const breadcrumb = (
    <nav className="text-sm text-muted">
      <Link href="/curs-practic" className="hover:text-brand">
        Curs practic
      </Link>
      <span className="mx-2">/</span>
      <Link href={hrefModulCurs(modul)} className="hover:text-brand">
        {modul.cod}
      </Link>
      <span className="mx-2">/</span>
      <span>{sublectieCod}</span>
    </nav>
  );

  const navigarePrevUrm = (
    <nav className="mt-8 flex flex-wrap justify-between gap-3 border-t border-border pt-6">
      {anterior ? (
        <Link
          href={hrefSublectieAdiacenta(anterior)}
          className="max-w-[45%] text-sm font-semibold text-brand hover:text-brand-dark"
        >
          ← {anterior.cod} {anterior.titlu}
        </Link>
      ) : (
        <span />
      )}
      {urmatoarea ? (
        <Link
          href={hrefSublectieAdiacenta(urmatoarea)}
          className="max-w-[45%] text-right text-sm font-semibold text-brand hover:text-brand-dark"
        >
          {urmatoarea.cod} {urmatoarea.titlu} →
        </Link>
      ) : (
        <Link
          href={hrefModulCurs(modul)}
          className="text-sm font-semibold text-brand hover:text-brand-dark"
        >
          Înapoi la modul →
        </Link>
      )}
    </nav>
  );

  const indexPas = modul.sublectii.findIndex((x) => x.cod === sublectieCod);
  const baraPasi = (
    <BaraPasi
      pasi={modul.sublectii.map((x) => ({
        href: `${hrefModulCurs(modul)}/${x.cod}`,
        titlu: x.titlu,
        tip: x.tip,
      }))}
      indexCurent={indexPas}
      modul={{ titlu: modul.titlu, href: hrefModulCurs(modul), eticheta: `Modulul ${modul.cod}` }}
    />
  );
  const pasCompact = (
    <p className="mt-3 text-sm font-bold text-foreground lg:hidden">
      Pasul {indexPas + 1} din {modul.sublectii.length}
    </p>
  );

  const { user, meta } = await getUtilizatorCurent();
  const areAcces = modul.gratuit || (await areAccesPlatit(user, meta));

  if (!areAcces) {
    // Variantă „teaser", randată server-side — la fel ca la liceu, conținutul
    // plătit nu e citit deloc pe această ramură.
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:grid lg:max-w-7xl lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10 lg:px-8">
        {baraPasi}
        <div className="min-w-0">
          {breadcrumbJsonLd}
          {breadcrumb}
          {pasCompact}

          <div className="mt-4 flex items-center gap-3 mb-6">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FA] text-[#306998]"><IconitaPas tip={sublectieInfo.tip} className="h-6 w-6" /></span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                {modul.cod} {modul.titlu}
              </p>
              <h1 className="text-2xl font-extrabold leading-tight text-foreground sm:text-3xl [font-family:var(--font-bricolage)]">
                {sublectieInfo.titlu}
              </h1>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-foreground/70">{sublectieInfo.descriere}</p>

          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/60 p-5 text-center">
            <p className="font-semibold text-amber-900">
              <Lock aria-hidden="true" className="mr-1.5 inline h-4 w-4 align-[-3px]" />Acest modul face parte din abonament (același pentru liceu și Cursul practic).
            </p>
            <p className="mt-1 text-sm text-amber-700">
              Modulul 1 e complet gratuit, ca să poți încerca stilul cursului
              înainte de a te abona.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link
                href="/curs-practic/preturi"
                className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
              >
                Vezi planurile cursului
              </Link>
              {!user ? (
                <Link
                  href={`/login?redirect=${encodeURIComponent(`/curs-practic/${modulSlug}/${sublectieCod}`)}`}
                  className="rounded-xl border border-black/10 px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand"
                >
                  Ai deja cont? Intră în cont
                </Link>
              ) : (
                <Link
                  href="/cont"
                  className="rounded-xl border border-black/10 px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand"
                >
                  Contul meu
                </Link>
              )}
            </div>
          </div>

          {navigarePrevUrm}
        </div>
      </div>
    );
  }

  const continut = await getSublectieContinutCurs(sublectieCod);
  const intrebari = await getQuizSublectie(sublectieCod);
  const exercitii = await getExercitiiSublectie(sublectieCod);
  const itemsCod = (continut?.blocuri ?? []).filter((b) => b.tip === "verifica-cod");

  const prefixModul = sublectieCod.replace(/\.\d+$/, "");

  function idURiNivelImplicit(listaExercitii: typeof exercitii): string[] {
    const nivelImplicit = NIVELE.find((n) => listaExercitii.some((e) => e.nivel === n.id))?.id;
    return listaExercitii.filter((e) => e.nivel === nivelImplicit).map((e) => e.id);
  }

  const exercitiiNecesare: string[] =
    intrebari.length > 0 && exercitii.length === 0
      ? (
          await Promise.all([
            getExercitiiSublectie(`${prefixModul}.4`),
            getExercitiiSublectie(`${prefixModul}.5`),
          ])
        ).flatMap(idURiNivelImplicit)
      : [];

  if (!continut) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:grid lg:max-w-7xl lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10 lg:px-8">
      {baraPasi}
      <div className="min-w-0">
        {breadcrumbJsonLd}
        {breadcrumb}
        {pasCompact}
        <MarcheazaPasDeschis cod={sublectieCod} sursa="curs_practic" />

        <div className="mt-4 flex items-center gap-3 mb-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FA] text-[#306998]"><IconitaPas tip={sublectieInfo.tip} className="h-6 w-6" /></span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
              {modul.cod} {modul.titlu}
            </p>
            <h1 className="text-2xl font-extrabold leading-tight text-foreground sm:text-3xl [font-family:var(--font-bricolage)]">
              {continut.titlu}
            </h1>
          </div>
        </div>

        {/* La pașii doar cu exerciții sau test nu există text: fără casetă goală. */}

        {!continut.esteVerificare && !continut.esteExercitii && continut.blocuri.length > 0 && (

        <LectieContainer>
          <BlocuriSublectie
            blocuri={continut.blocuri}
            esteVerificare={continut.esteVerificare}
            esteExercitii={continut.esteExercitii}
            permiteRulare={!sublectieCod.endsWith(".3")}
          />

        </LectieContainer>

        )}

        {itemsCod.length > 0 && (
          <div className="mt-10 space-y-6">
            <h3 className="flex items-center gap-2 text-lg font-bold text-foreground [font-family:var(--font-bricolage)]">
              <PencilLine aria-hidden="true" className="h-5 w-5 text-[#306998]" />
              Scrie tu codul — verificare prin execuție
            </h3>
            {itemsCod.map((b, idx) => {
              const item = b as Extract<
                import("@/lib/markdownMini").Bloc,
                { tip: "verifica-cod" }
              >;
              return (
                <ScrollReveal key={idx} index={idx} delayMs={100}>
                  <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-depth-sm">
                    <p className="text-sm font-medium text-foreground">{item.enunt}</p>
                    <div className="mt-3">
                      <PythonEditor
                        initialCode={item.template || "# Scrie aici codul tău Python\n"}
                        expectedOutput={item.expectedOutput}
                        titlu="Editor Python (rulează în browser)"
                        height={item.template ? 180 : 140}
                      />
                    </div>
                    <p className="mt-2 text-xs text-foreground/65">
                      Rulează codul — dacă rezultatul corespunde, ai demonstrat că
                      stăpânești conceptul, nu doar l-ai recunoscut în grilă.
                    </p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        )}

        <ScrollReveal className="mt-10">
          <SublectieGate
            exercitii={exercitii}
            intrebari={intrebari}
            clasa="CP"
            sublectieCod={sublectieCod}
            autentificat={Boolean(user)}
            exercitiiNecesare={exercitiiNecesare}
          />
        </ScrollReveal>

        {navigarePrevUrm}
      </div>
    </div>
  );
}
