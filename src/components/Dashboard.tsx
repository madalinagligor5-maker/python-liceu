import Link from "next/link";
import { ArrowRight, Check, Flame, Lock, Sparkles, Star } from "lucide-react";
import IconitaPas from "@/components/IconitaPas";
import { CardProvocareZilei, CardRecapitulareSpatiata } from "@/components/PanouDreapta";
import { getCapitol, hrefModul, numeClasa, numeClasaScurt, TOATE_CLASELE, type Modul } from "@/lib/curriculum";
import { nivelAccesLectii } from "@/lib/acces";
import { progresNivel, provocareaZilei, type ProgresUtilizator } from "@/lib/progres";

/** Pașii care se salvează în cont (recapitularea și conceptul doar se citesc). */
const TIPURI_VERIFICATE = new Set(["prezice", "ghidat", "independent", "verificare"]);

type StareModul = {
  modul: Modul;
  facuti: number;
  total: number;
  /** Primul pas cu verificare nefăcut (sau primul pas, dacă modulul n-a fost început). */
  urmatorulPas: Modul["sublectii"][number];
};

function stareModul(m: Modul, reusite: Set<string>): StareModul {
  const verificati = m.sublectii.filter((s) => TIPURI_VERIFICATE.has(s.tip));
  const facuti = verificati.filter((s) => reusite.has(s.cod)).length;
  const urmator = facuti === 0 ? m.sublectii[0] : verificati.find((s) => !reusite.has(s.cod)) ?? m.sublectii[0];
  return { modul: m, facuti, total: verificati.length, urmatorulPas: urmator };
}

const hrefPas = (m: Modul, cod: string) => `/curriculum/${m.clasa}/${m.slug}/${cod}`;

export default function Dashboard({
  prenume,
  progres,
  clasaSelectata,
  provocareRezolvata = false,
  recapitulare = null,
}: {
  prenume: string;
  progres: ProgresUtilizator;
  clasaSelectata: string;
  provocareRezolvata?: boolean;
  recapitulare?: {
    sublectieSlug: string;
    intrebare: { intrebare: string; variante: string[]; corect: number };
    xp: number;
  } | null;
}) {
  // Progresul din modulele de curriculum se salvează ca „sub-<cod pas>”.
  const reusite = new Set(
    progres.lectiiFinalizate.filter((s) => s.startsWith("sub-")).map((s) => s.slice(4))
  );
  const capitol = getCapitol(clasaSelectata) ?? getCapitol("IX")!;
  const moduleClasa = capitol.module.map((m) => stareModul(m, reusite));
  const deContinuat = moduleClasa.find((s) => s.facuti > 0 && s.facuti < s.total) ?? moduleClasa.find((s) => s.facuti < s.total);
  const terminate = moduleClasa.filter((s) => s.total > 0 && s.facuti === s.total).length;
  const { nivel, xpNivelUrmator, procent } = progresNivel(progres.xpTotal);
  const provocare = provocareaZilei(progres.lectiiFinalizate);

  const statistici = [
    { eticheta: "zile la rând", valoare: progres.streakZile, Iconita: Flame },
    { eticheta: "XP", valoare: progres.xpTotal, Iconita: Star },
    { eticheta: `module terminate (${numeClasaScurt(capitol.clasa)})`, valoare: terminate, Iconita: Check },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-black text-[#172033] sm:text-4xl [font-family:var(--font-bricolage)]">
            Bună, {prenume}
          </h1>
          <p className="mt-1 text-[#5F6673]">
            Nivelul {nivel} · {progres.xpTotal} / {xpNivelUrmator} XP până la nivelul următor
          </p>
          <div className="mt-2 h-1.5 w-56 overflow-hidden rounded-full bg-black/[0.07]" aria-hidden="true">
            <div className="h-full rounded-full bg-[#306998]" style={{ width: `${procent}%` }} />
          </div>
        </div>
        <dl className="flex gap-6">
          {statistici.map(({ eticheta, valoare, Iconita }) => (
            <div key={eticheta}>
              <dt className="flex items-center gap-1.5 text-xs text-[#5F6673]">
                <Iconita aria-hidden="true" className="h-3.5 w-3.5 text-[#306998]" />
                {eticheta}
              </dt>
              <dd className="mt-0.5 text-2xl font-black text-[#172033] [font-family:var(--font-bricolage)]">{valoare}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          {/* Acțiunea principală: de unde continui */}
          {deContinuat ? (
            <section className="rounded-2xl bg-[#172033] p-6 text-white sm:p-7" aria-labelledby="continua-titlu">
              <p className="text-xs font-bold uppercase tracking-wider text-[#FFD43B]">
                {deContinuat.facuti > 0 ? "Continuă de unde ai rămas" : "Următorul modul"}
              </p>
              <h2 id="continua-titlu" className="mt-2 text-2xl font-black leading-tight [font-family:var(--font-bricolage)]">
                {deContinuat.modul.cod} · {deContinuat.modul.titlu}
              </h2>
              <p className="mt-2 flex items-center gap-2 text-sm text-white/75">
                <IconitaPas tip={deContinuat.urmatorulPas.tip} className="h-4 w-4 text-[#FFD43B]" />
                Pasul: {deContinuat.urmatorulPas.titlu}
              </p>
              <div className="mt-4 flex items-center gap-3">
                <div className="h-1.5 w-40 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-[#FFD43B]"
                    style={{ width: `${Math.round((deContinuat.facuti / Math.max(1, deContinuat.total)) * 100)}%` }}
                  />
                </div>
                <span className="text-xs text-white/70">
                  {deContinuat.facuti} din {deContinuat.total} pași cu verificare
                </span>
              </div>
              <Link
                href={hrefPas(deContinuat.modul, deContinuat.urmatorulPas.cod)}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#FFD43B] px-5 py-3 text-sm font-black text-[#172033] transition hover:bg-[#F5C518]"
              >
                {deContinuat.facuti > 0 ? "Continuă" : "Începe modulul"}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </section>
          ) : (
            <section className="rounded-2xl bg-[#172033] p-6 text-white sm:p-7">
              <h2 className="text-2xl font-black [font-family:var(--font-bricolage)]">
                Ai terminat toate modulele din {numeClasa(capitol.clasa)}.
              </h2>
              <p className="mt-2 text-sm text-white/75">Alege altă clasă de mai jos sau exersează în laborator.</p>
            </section>
          )}

          {/* Modulele clasei */}
          <section className="mt-10" aria-labelledby="module-titlu">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="module-titlu" className="text-xl font-black text-[#172033] [font-family:var(--font-bricolage)]">
                Modulele tale · {capitol.titlu}
              </h2>
            </div>
            <nav aria-label="Alege clasa" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              {TOATE_CLASELE.map((c) => (
                <Link
                  key={c}
                  href={`/?clasa=${c}`}
                  aria-current={c === capitol.clasa ? "page" : undefined}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    c === capitol.clasa
                      ? "bg-[#172033] text-white"
                      : "border border-black/10 bg-white text-[#172033]/75 hover:border-[#306998]/50 hover:text-[#306998]"
                  }`}
                >
                  {numeClasaScurt(c)}
                </Link>
              ))}
            </nav>

            <ol className="mt-4 divide-y divide-black/[0.07] rounded-2xl border border-black/10 bg-white">
              {moduleClasa.map((s) => {
                const gata = s.total > 0 && s.facuti === s.total;
                const curent = s === deContinuat;
                const cuAbonament = nivelAccesLectii(s.modul) === "abonament";
                return (
                  <li key={s.modul.cod}>
                    <Link
                      href={curent ? hrefPas(s.modul, s.urmatorulPas.cod) : hrefModul(s.modul)}
                      className={`group flex items-center gap-4 px-4 py-3.5 transition hover:bg-[#FAF7F0] ${curent ? "bg-[#FFF8DB]" : ""}`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          gata ? "bg-emerald-100 text-emerald-700" : curent ? "bg-[#172033] text-white" : "bg-black/[0.05] text-[#172033]/70"
                        }`}
                      >
                        {gata ? <Check aria-label="terminat" className="h-4 w-4" /> : s.modul.numar}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-[#172033]">{s.modul.titlu}</span>
                        <span className="mt-0.5 flex items-center gap-2 text-xs text-[#5F6673]">
                          {s.facuti > 0 && !gata ? `${s.facuti} din ${s.total} pași` : gata ? "terminat" : "neînceput"}
                          {cuAbonament && (
                            <span className="inline-flex items-center gap-1">
                              · <Lock aria-hidden="true" className="h-3 w-3" /> abonament
                            </span>
                          )}
                        </span>
                      </span>
                      <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-[#172033]/30 transition group-hover:translate-x-0.5 group-hover:text-[#306998]" />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        {/* Coloana secundară: doar ce se poate face azi */}
        <aside className="space-y-4">
          {recapitulare && (
            <CardRecapitulareSpatiata
              sublectieSlug={recapitulare.sublectieSlug}
              intrebare={recapitulare.intrebare.intrebare}
              variante={recapitulare.intrebare.variante}
              corect={recapitulare.intrebare.corect}
              xp={recapitulare.xp}
            />
          )}
          {provocare && (
            <CardProvocareZilei
              intrebare={provocare.intrebare.intrebare}
              variante={provocare.intrebare.variante}
              corect={provocare.intrebare.corect}
              xp={provocare.xp}
              deblocata
              dejaRezolvata={provocareRezolvata}
            />
          )}
          <div className="rounded-2xl border border-black/10 bg-white p-5">
            <h3 className="text-sm font-bold text-[#172033]">Exersează liber</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/lab" className="font-semibold text-[#306998] hover:underline">Laboratorul Python</Link>
                <span className="text-[#5F6673]"> — scrii și rulezi orice cod</span>
              </li>
              <li>
                <Link href="/exercitii" className="font-semibold text-[#306998] hover:underline">Exerciții</Link>
                <span className="text-[#5F6673]"> — pe teme, cu verificare</span>
              </li>
              <li>
                <Link href="/cont" className="font-semibold text-[#306998] hover:underline">Contul meu</Link>
                <span className="text-[#5F6673]"> — progres, abonament, setări</span>
              </li>
            </ul>
          </div>
          {progres.insigne.length > 0 && (
            <div className="rounded-2xl border border-black/10 bg-white p-5">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#172033]">
                <Sparkles aria-hidden="true" className="h-4 w-4 text-[#306998]" /> Insigne
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {progres.insigne.map((slug) => (
                  <li key={slug} className="rounded-full bg-[#EEF4FA] px-3 py-1 text-xs font-semibold text-[#306998]">
                    {slug === "predictie-reusita" ? "Predicție" : slug.replaceAll("-", " ")}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
