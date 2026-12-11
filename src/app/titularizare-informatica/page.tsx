import Link from "next/link";
import FaqJsonLd from "@/components/seo/FaqJsonLd";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { metadatePagina } from "@/lib/seo";
import { getModul, hrefModul } from "@/lib/curriculum";
import { getLectiiTitularizare } from "@/lib/titularizare";
import { BIBLIOGRAFIE_PYTHON, CAPITOLE_PROGRAMA, SURSA_PROGRAMA } from "@/lib/programaTitularizare";

export const metadata = metadatePagina({
  titlu: "Titularizare Informatică 2027: programa, cu Python explicat",
  descriere:
    "Programa de titularizare pentru Informatică și TIC, pe capitole: fiecare temă de algoritmică, Python, baze de date și ML e legată de lecții și exerciții.",
  cale: "/titularizare-informatica",
});

const INTREBARI = [
  {
    intrebare: "Pe ce programă se bazează pagina?",
    raspuns: `Pe programa de concurs pentru Informatică și Tehnologia informației: ${SURSA_PROGRAMA}. Pentru calendar, metodologie și structura probelor, consultă documentele oficiale publicate de Ministerul Educației.`,
  },
  {
    intrebare: "Ce teme intră la proba practică?",
    raspuns:
      "Programa precizează că proba practică se susține din temele marcate cu (*) din capitolele 1, 2, 3, 5.A, 8, 9 și 10. Pe această pagină, temele respective au eticheta „proba practică”.",
  },
  {
    intrebare: "Am predat până acum în C++. Mă ajută lecțiile de aici?",
    raspuns:
      "Da. Lecția gratuită „Din C++ în Python” pune față în față construcțiile pe care le folosești deja (vectori, string, struct, fișiere, citire) cu echivalentul lor în Python, iar modulele de liceu acoperă pas cu pas temele de algoritmică din programă.",
  },
  {
    intrebare: "Ce este gratuit și ce face parte din abonament?",
    raspuns:
      "Pagina cu programa și primele trei lecții de pregătire sunt gratuite. Restul lecțiilor de pregătire fac parte din același abonament care deschide lecțiile de liceu și Cursul practic de Python, cu o probă gratuită de 7 zile.",
  },
  {
    intrebare: "Acoperă site-ul toată programa?",
    raspuns:
      "Nu. Sunt acoperite algoritmica, limbajul Python, bazele de date, învățarea automată și o parte din metodică. Limbajul C++ și temele de TIC (birotică, multimedia, pagini web, hardware, rețele) nu sunt tratate pe site; pe pagină sunt marcate explicit.",
  },
];

function hrefModulRef(ref: string): { titlu: string; href: string } | null {
  const [clasa, slug] = ref.split("/");
  const m = getModul(clasa, slug);
  return m ? { titlu: m.titlu, href: hrefModul(m) } : null;
}

export default async function TitularizarePage() {
  const lectii = await getLectiiTitularizare();
  const titluLectie = new Map(lectii.map((l) => [l.slug, l.titlu]));
  const nrModule = new Set(CAPITOLE_PROGRAMA.flatMap((c) => c.teme.flatMap((t) => t.module ?? []))).size;
  const primaLectie = lectii[0];

  return (
    <div className="bg-[#FAF7F0] text-[#1E2430]">
      <FaqJsonLd intrebari={INTREBARI} />
      <BreadcrumbJsonLd firimituri={[{ nume: "Titularizare Informatică" }]} />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-xs font-black uppercase tracking-widest text-amber-800">Pentru candidații la titularizare</p>
        <h1 className="mt-2 text-3xl font-black leading-tight sm:text-4xl [font-family:var(--font-bricolage)]">
          Titularizare Informatică și TIC: programa, temă cu temă, cu Python
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#3B4252]">
          Programa de concurs cere Python la aproape fiecare capitol de specialitate: structuri de date, algoritmi, baze
          de date, învățare automată. Aici găsești programa organizată pe capitole și, pentru fiecare temă, lecțiile de
          pe site unde o poți recapitula cu cod pe care îl rulezi direct în browser.
        </p>
        <p className="mt-2 text-xs text-[#525B6C]">Sursa: {SURSA_PROGRAMA}.</p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {primaLectie && (
            <Link
              href={`/titularizare-informatica/${primaLectie.slug}`}
              data-eveniment="cta_incepe_gratuit"
              data-ev-loc="titularizare"
              className="rounded-xl bg-amber-400 px-6 py-3 text-sm font-black text-slate-950 shadow-xs transition hover:bg-amber-500 active:scale-95"
            >
              Începe cu prima lecție gratuită →
            </Link>
          )}
          <a href="#programa" className="text-sm font-bold underline decoration-amber-400 underline-offset-4 hover:text-amber-800">
            Vezi programa pe capitole
          </a>
        </div>

        <dl className="mt-8 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl border border-[#EBE7DF] bg-white p-3">
            <dt className="text-[11px] font-bold uppercase tracking-wide text-[#525B6C]">capitole</dt>
            <dd className="text-2xl font-black">{CAPITOLE_PROGRAMA.length}</dd>
          </div>
          <div className="rounded-2xl border border-[#EBE7DF] bg-white p-3">
            <dt className="text-[11px] font-bold uppercase tracking-wide text-[#525B6C]">module legate</dt>
            <dd className="text-2xl font-black">{nrModule}</dd>
          </div>
          <div className="rounded-2xl border border-[#EBE7DF] bg-white p-3">
            <dt className="text-[11px] font-bold uppercase tracking-wide text-[#525B6C]">lecții de pregătire</dt>
            <dd className="text-2xl font-black">{lectii.length}</dd>
          </div>
        </dl>

        <section className="mt-12" aria-labelledby="lectii">
          <h2 id="lectii" className="text-2xl font-black [font-family:var(--font-bricolage)]">
            Lecții de pregătire
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-[#525B6C]">
            Scrise pentru nivelul de profesor, nu de elev: ce trebuie să știi sigur, unde greșesc des candidații și cum
            explici la clasă.
          </p>
          <ol className="mt-5 space-y-3">
            {lectii.map((l, i) => (
              <li key={l.slug}>
                <Link
                  href={`/titularizare-informatica/${l.slug}`}
                  className="flex items-start gap-4 rounded-2xl border border-[#EBE7DF] bg-white p-4 shadow-sm transition hover:border-amber-300 hover:shadow-md"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-sm font-black text-amber-900">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-[#525B6C]">{l.capitol}</span>
                    <span className="mt-0.5 block font-bold">{l.titlu}</span>
                    <span className="mt-1 block text-sm text-[#525B6C]">{l.descriere}</span>
                  </span>
                  <span
                    className={`self-center whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-bold ${
                      l.gratuit ? "bg-emerald-50 text-success" : "bg-surface text-locked"
                    }`}
                  >
                    {l.gratuit ? "gratuit" : "🔒 abonament"}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section id="programa" className="mt-14 scroll-mt-24" aria-labelledby="titlu-programa">
          <h2 id="titlu-programa" className="text-2xl font-black [font-family:var(--font-bricolage)]">
            Programa pe capitole
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-[#525B6C]">
            Temele sunt rezumate în ordinea din programă. Eticheta <strong>proba practică</strong> marchează temele cu
            (*) din programă. Deschide un capitol ca să vezi unde găsești fiecare temă pe site.
          </p>

          <div className="mt-5 space-y-3">
            {CAPITOLE_PROGRAMA.map((cap) => (
              <details key={cap.cod} className="group rounded-2xl border border-[#EBE7DF] bg-white p-4 open:shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                  <span>
                    <span className="mr-2 text-xs font-black text-amber-800">{cap.cod}</span>
                    <span className="font-bold">{cap.titlu}</span>
                  </span>
                  <span aria-hidden="true" className="text-[#525B6C] transition group-open:rotate-180">
                    ▾
                  </span>
                </summary>

                {cap.neacoperit && (
                  <p className="mt-3 rounded-xl bg-[#F3EFE6] p-3 text-sm text-[#3B4252]">{cap.neacoperit}</p>
                )}

                {cap.teme.length > 0 && (
                  <ul className="mt-3 space-y-4">
                    {cap.teme.map((t) => {
                      const moduleTema = (t.module ?? []).map(hrefModulRef).filter((m) => m !== null);
                      const lectiiTema = (t.lectii ?? []).filter((s) => titluLectie.has(s));
                      return (
                        <li key={t.text} className="border-t border-[#F1EDE5] pt-3 first:border-0 first:pt-0">
                          <p className="text-sm text-[#1E2430]">
                            {t.text}
                            {t.practica && (
                              <span className="ml-2 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                                proba practică
                              </span>
                            )}
                          </p>
                          {(moduleTema.length > 0 || lectiiTema.length > 0) && (
                            <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[13px]">
                              {lectiiTema.map((s) => (
                                <Link key={s} href={`/titularizare-informatica/${s}`} className="font-semibold text-amber-800 underline underline-offset-2">
                                  Lecție: {titluLectie.get(s)}
                                </Link>
                              ))}
                              {moduleTema.map((m) => (
                                <Link key={m.href} href={m.href} className="text-[#3B4252] underline decoration-[#D9D3C7] underline-offset-2 hover:text-amber-800">
                                  {m.titlu}
                                </Link>
                              ))}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </details>
            ))}
          </div>
        </section>

        <section className="mt-14" aria-labelledby="bibliografie">
          <h2 id="bibliografie" className="text-xl font-black">
            Cărțile de Python din bibliografia programei
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#3B4252]">
            {BIBLIOGRAFIE_PYTHON.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-[#525B6C]">
            Bibliografia completă (inclusiv algoritmică, baze de date și metodică) se află în anexa programei.
          </p>
        </section>

        <section className="mt-14" aria-labelledby="faq">
          <h2 id="faq" className="text-xl font-black">
            Întrebări frecvente
          </h2>
          <dl className="mt-4 space-y-4 text-sm">
            {INTREBARI.map((q) => (
              <div key={q.intrebare}>
                <dt className="font-bold">{q.intrebare}</dt>
                <dd className="mt-1 text-[#3B4252]">{q.raspuns}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
