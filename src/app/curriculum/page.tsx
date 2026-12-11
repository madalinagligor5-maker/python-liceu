import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { capitole, numeClasa, structura } from "@/lib/curriculum";
import { nivelAccesLectii } from "@/lib/acces";
import { metadatePagina } from "@/lib/seo";

export const metadata = metadatePagina({
  titlu: "Curriculum de Informatică în Python, clasele VII–XII",
  descriere:
    "Structura lecțiilor de Informatică în Python: gimnaziu (clasele VII–VIII) și liceu (clasele IX–XII, 4 capitole, 88 de module), fiecare modul în 6 pași.",
  cale: "/curriculum",
});

export default function CurriculumPage() {
  // Gimnaziul (VII–VIII) și liceul (IX–XII) apar împreună: pagina servește
  // un singur scop — să alegi clasa și să intri în module.
  const clase = capitole.filter((c) => !c.clasa.startsWith("P"));
  const descriereAcces = (c: (typeof clase)[number]) => {
    const gratuite = c.module.filter((m) => nivelAccesLectii(m) === "gratuit").length;
    const deschise = c.module.filter((m) => nivelAccesLectii(m) === "deschis").length;
    if (gratuite === c.module.length) return "toate gratuite";
    const parti = [
      gratuite > 0 && `${gratuite} gratuite`,
      deschise > 0 && `${deschise} cu acces deschis`,
    ].filter(Boolean);
    return parti.length > 0 ? `${parti.join(", ")}, restul cu abonament` : "cu abonament";
  };

  return (
    <div className="min-h-screen text-[#172033]">
      <div className="page-shell max-w-6xl">
        <div className="max-w-2xl">
          <span className="eyebrow mb-4">Curriculum · clasele VII–XII</span>
          <h1 className="text-4xl font-black leading-[1.05] text-[#172033] sm:text-5xl [font-family:var(--font-bricolage)]">
            Alege clasa ta
          </h1>
          <p className="mt-4 text-[#5F6673] leading-relaxed sm:text-lg">
            Fiecare clasă are modulele ei, în ordinea programei. Fiecare modul are aceiași 6 pași, așa că știi mereu ce urmează.
          </p>
        </div>

        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {clase.map((c) => (
            <li key={c.clasa}>
              <Link
                href={`/curriculum/${c.clasa}`}
                className="group flex h-full flex-col rounded-2xl border border-black/10 bg-white p-5 transition hover:border-[#306998]/50"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="text-2xl font-black text-[#172033] [font-family:var(--font-bricolage)]">
                    {numeClasa(c.clasa)}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-5 w-5 text-[#172033]/35 transition group-hover:translate-x-0.5 group-hover:text-[#306998]" />
                </span>
                <span className="mt-1 text-sm font-semibold text-[#306998]">{c.titlu}</span>
                <span className="mt-3 text-xs text-[#5F6673]">
                  {c.module.length} module · {descriereAcces(c)}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-5 text-sm text-[#5F6673]">
          Nu știi de unde să începi? Dacă n-ai mai scris cod,{" "}
          <Link href="/curriculum/VII" className="font-semibold text-[#306998] underline underline-offset-2">
            începe cu clasa a VII-a
          </Link>
          {" "}— e gratuită și pornește de la zero.
        </p>

        {/* Cum arată un modul */}
        <section className="mt-20 grid gap-8 lg:grid-cols-[0.65fr_1.35fr]">
          <div>
            <span className="eyebrow">Cum înveți</span>
            <h2 className="mt-4 text-3xl font-black leading-tight text-[#172033] [font-family:var(--font-bricolage)]">Cei 6 pași ai unui modul</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5F6673]">Aceeași ordine în fiecare modul, ca să știi mereu unde ești și ce urmează.</p>
          </div>
          <ol className="border-t border-black/10">
            {structura.sablon_sublectii.map((s, i) => (
              <li
                key={s.titlu}
                className="grid grid-cols-[3rem_1fr] gap-3 border-b border-black/10 py-4"
              >
                <span className="font-mono text-xs font-black text-[#C6780B]">0{i + 1}</span>
                <div><p className="font-bold text-[#172033] text-sm">{s.titlu}</p>
                <p className="mt-1 text-sm text-[#5F6673]">{s.descriere}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <p className="mt-16 max-w-3xl border-t border-black/10 pt-6 text-xs leading-relaxed text-[#5F6673]">
          Temele de liceu urmează programele școlare de Informatică aprobate prin OMEC nr. 6930/19.12.2025 și Ordinul nr. 4.370/2026; gimnaziul urmează programa proprie (OMEN 3393/2017). Ordinea de la clasă poate diferi. Platforma nu este un material oficial al Ministerului Educației; pentru documentele oficiale, consultă{" "}
          <a href="https://www.edu.ro" className="font-semibold underline underline-offset-2" rel="noopener">edu.ro</a>.
        </p>
      </div>
    </div>
  );
}
