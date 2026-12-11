import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlocuriSublectie from "@/components/BlocuriSublectie";
import LectieContainer from "@/components/LectieContainer";
import MarcheazaPasDeschis from "@/components/MarcheazaPasDeschis";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import JsonLd from "@/components/seo/JsonLd";
import { lectieTitularizare } from "@/lib/dateStructurate";
import { getLectieTitularizare, getLectiiTitularizare } from "@/lib/titularizare";
import { getUtilizatorCurent } from "@/lib/subscription";
import { areAccesPlatit } from "@/lib/accesPlatit";
import { metadatePagina } from "@/lib/seo";
import { Lock } from "lucide-react";

type Params = { slug: string };

export const dynamic = "force-dynamic";

const CALE_HUB = "/titularizare-informatica";

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const lectie = await getLectieTitularizare(slug);
  if (!lectie) return {};
  return metadatePagina({
    titlu: lectie.titluSeo,
    descriere: lectie.descriere,
    cale: `${CALE_HUB}/${lectie.slug}`,
    // Lecțiile cu abonament arată doar un rezumat: nu le trimitem la indexare.
    noindex: !lectie.gratuit,
  });
}

export default async function LectieTitularizarePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const toate = await getLectiiTitularizare();
  const index = toate.findIndex((l) => l.slug === slug);
  if (index === -1) notFound();
  const lectie = toate[index];
  const anterioara = toate[index - 1];
  const urmatoarea = toate[index + 1];

  const { user, meta } = await getUtilizatorCurent();
  const areAcces = lectie.gratuit || (await areAccesPlatit(user, meta));

  const antet = (
    <>
      <BreadcrumbJsonLd firimituri={[{ nume: "Titularizare Informatică", cale: CALE_HUB }, { nume: lectie.titlu }]} />
      <nav className="text-sm text-muted">
        <Link href={CALE_HUB} className="hover:text-brand">
          Titularizare Informatică
        </Link>
        <span className="mx-2">/</span>
        <span>{lectie.titlu}</span>
      </nav>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-brand">
        Programa: {lectie.capitol}
        {lectie.gratuit && <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 normal-case tracking-normal text-success">gratuit</span>}
      </p>
      <h1 className="mt-1 text-2xl font-extrabold leading-tight text-foreground sm:text-3xl [font-family:var(--font-bricolage)]">
        {lectie.titlu}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-foreground/70">{lectie.descriere}</p>
    </>
  );

  const navigare = (
    <nav aria-label="Navigare între lecții" className="mt-10 grid gap-3 sm:grid-cols-2">
      {anterioara ? (
        <Link href={`${CALE_HUB}/${anterioara.slug}`} className="rounded-2xl border border-border bg-white p-4 text-sm hover:border-brand/40">
          <span className="block text-xs text-foreground/60">← Lecția anterioară</span>
          <span className="font-semibold">{anterioara.titlu}</span>
        </Link>
      ) : (
        <span />
      )}
      {urmatoarea && (
        <Link href={`${CALE_HUB}/${urmatoarea.slug}`} className="rounded-2xl border border-border bg-white p-4 text-right text-sm hover:border-brand/40">
          <span className="block text-xs text-foreground/60">Lecția următoare →</span>
          <span className="font-semibold">{urmatoarea.titlu}</span>
        </Link>
      )}
    </nav>
  );

  if (!areAcces) {
    // Conținutul plătit nu e trimis deloc pe această ramură.
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {antet}
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/60 p-5 text-center">
          <p className="font-semibold text-amber-900"><Lock aria-hidden="true" className="mr-1.5 inline h-4 w-4 align-[-3px]" />Lecția face parte din abonament.</p>
          <p className="mt-1 text-sm text-amber-800">
            Același abonament îți deschide și lecțiile de liceu și Cursul practic de Python. Începi cu o probă gratuită
            de 7 zile.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href="/preturi" className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark">
              Vezi abonamentul
            </Link>
            <Link
              href={user ? "/cont" : `/login?redirect=${encodeURIComponent(`${CALE_HUB}/${lectie.slug}`)}`}
              className="rounded-xl border border-black/10 px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand"
            >
              {user ? "Contul meu" : "Ai deja cont? Intră în cont"}
            </Link>
          </div>
        </div>
        {navigare}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:max-w-5xl lg:px-8">
      <MarcheazaPasDeschis cod={`T.${lectie.slug}`} sursa="titularizare" />
      {lectie.gratuit && <JsonLd date={lectieTitularizare(lectie)} />}
      {antet}
      <div className="mt-8">
        <LectieContainer>
          <BlocuriSublectie blocuri={lectie.blocuri} />
        </LectieContainer>
      </div>

      {lectie.module.length > 0 && (
        <section className="mt-10 rounded-2xl border border-border bg-white p-5">
          <h2 className="text-base font-black text-foreground">Aprofundează pe site</h2>
          <p className="mt-1 text-sm text-foreground/70">
            Modulele de liceu care tratează tema pas cu pas, cu exerciții verificate automat:
          </p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {lectie.module.map((m) => (
              <li key={m.href}>
                <Link href={m.href} className="font-semibold text-brand underline underline-offset-2">
                  {m.titlu}
                </Link>{" "}
                <span className="text-foreground/60">· clasa a {m.clasa}-a</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {navigare}
    </div>
  );
}
