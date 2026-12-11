import Link from "next/link";
import Image from "next/image";
import { Compass, GraduationCap, Laptop, Plus, Presentation, Puzzle, Sprout, type LucideIcon } from "lucide-react";
import HeroCodeRunner from "@/components/HeroCodeRunner";
import AnimatiiAcasa from "@/components/AnimatiiAcasa";
import statistici from "@/generated/statistici.json";
import Dashboard from "@/components/Dashboard";
import NewsletterForm from "@/components/NewsletterForm";
import { getUtilizatorCurent } from "@/lib/subscription";
import { getProgresUtilizator } from "@/lib/progres";
import { TOATE_CLASELE } from "@/lib/curriculum";
import { TRASEE, type Traseu } from "@/lib/trasee";
import { creeazaClientServer } from "@/lib/supabase/server";
import { getToateArticolele } from "@/lib/blog";
import FaqJsonLd from "@/components/seo/FaqJsonLd";
import JsonLd from "@/components/seo/JsonLd";
import { organizatie, website } from "@/lib/dateStructurate";
import { metadatePagina } from "@/lib/seo";

export const metadata = metadatePagina({
  titlu: "Cursuri Python online în română | Academia Python",
  titluAbsolut: true,
  descriere:
    "Învață Python în română, cu exerciții în browser: Kids, gimnaziu, liceu (clasele IX–XII, după programa oficială) și un curs practic de la zero.",
  cale: "/",
});

const FAQ = [
  {
    intrebare: "Chiar pot începe fără să plătesc nimic?",
    raspuns:
      "Da, fără cont și fără card. Sunt gratuite: toate cele 6 module Kids Junior și lecțiile „Python pentru copii”, toate cele 5 module de gimnaziu (clasele VII–VIII), primele 3 module din clasa a IX-a și modulul 1 din cursul practic. Pagina Prețuri explică exact ce înseamnă „gratuit”, „acces deschis” și „necesită abonament”.",
  },
  {
    intrebare: "Trebuie să instalez Python pe laptop?",
    raspuns:
      "Nu. Codul se scrie și rulează direct în pagină, în browser. Prima rulare descarcă interpretorul Python (aprox. 15 MB), apoi merge imediat.",
  },
  {
    intrebare: "Se potrivește cu ce facem la școală?",
    raspuns:
      "Lecțiile de gimnaziu și liceu sunt organizate pe clase și au fost structurate după programele școlare de Informatică. Pentru detalii despre documentele folosite ca reper, vezi pagina Curriculum. Ordinea temelor de la clasă poate diferi de la profesor la profesor.",
  },
  {
    intrebare: "Mă ajută la Bacalaureat?",
    raspuns:
      "Lecțiile exersează algoritmii și structurile de date studiate la liceu, utile și pentru evaluările de la clasă. Nu sunt un curs oficial de pregătire pentru Bacalaureat. Calendarul și programa examenului se stabilesc prin ordine ale Ministerului Educației; verifică întotdeauna documentele oficiale pentru generația ta.",
  },
];

const PASI_LECTIE = [
  {
    titlu: "Citești o explicație scurtă",
    text: "În română, cu exemple din viața de elev. Fiecare idee nouă vine cu un exemplu de cod comentat.",
    imagine: "/images/platforma/lectie-explicatie.png",
    imagineMobil: { src: "/images/platforma/lectie-explicatie-mobil.png", latime: 716, inaltime: 1120 },
    alt: "O lecție de pe site: explicația despre variabile, cu un exemplu de cod",
    latime: 1440,
    inaltime: 1038,
  },
  {
    titlu: "Rulezi codul pe loc",
    text: "Un clic pe „Rulează” și vezi rezultatul sub cod. Fără instalare; dacă apare o eroare, primești și explicația ei.",
    imagine: "/images/platforma/lectie-rulare.png",
    imagineMobil: { src: "/images/platforma/lectie-rulare-mobil.png", latime: 616, inaltime: 588 },
    alt: "Un exemplu de cod rulat în lecție, cu rezultatul afișat dedesubt",
    latime: 1308,
    inaltime: 588,
  },
  {
    titlu: "Verifici ce ai înțeles",
    text: "Exerciții verificate automat și un test scurt la final, cu explicația fiecărui răspuns.",
    imagine: "/images/platforma/lectie-verificare.png",
    imagineMobil: { src: "/images/platforma/lectie-verificare-mobil.png", latime: 616, inaltime: 784 },
    alt: "O întrebare din testul de final, cu răspunsul corect marcat și explicația lui",
    latime: 1340,
    inaltime: 552,
  },
];

const CIFRE = [
  { valoare: statistici.moduleScoala, eticheta: "module pe clase, de la Kids la a XII-a" },
  { valoare: statistici.moduleCurs, eticheta: "module în cursul practic pentru adulți" },
  { valoare: statistici.exercitii, eticheta: "exerciții verificate automat" },
  { valoare: statistici.articole, eticheta: "ghiduri gratuite pe blog" },
];

type Alegere = {
  Icon: LucideIcon;
  eticheta: string;
  detaliu: string;
  href: string;
  traseu?: string;
  secundar?: boolean;
};

const ALEGERI: Alegere[] = [
  { Icon: Puzzle, eticheta: "Copil", detaliu: "clasele I–IV, prin jocuri", href: "/kids", traseu: "kids" },
  { Icon: Sprout, eticheta: "Gimnaziu", detaliu: "clasele VII–VIII, gratuit", href: "/curriculum/VII/primii-pasi-in-python/VII.1.1", traseu: "gimnaziu" },
  { Icon: GraduationCap, eticheta: "Liceu", detaliu: "clasele IX–XII, pe programă", href: "/curriculum", traseu: "liceu" },
  { Icon: Laptop, eticheta: "Adult", detaliu: "Python de la zero", href: "/curs-practic/ce-e-programarea-si-de-ce-python/CP1.1.1", traseu: "curs-practic" },
  { Icon: Presentation, eticheta: "Profesor", detaliu: "titularizare și materiale", href: "/titularizare-informatica" },
  { Icon: Compass, eticheta: "Nu știu încă", detaliu: "te ajutăm să alegi", href: "/start", secundar: true },
];

function traseu(id: Traseu["id"]): Traseu {
  return TRASEE.find((t) => t.id === id)!;
}

function prenumeDinEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  const prima = local.split(/[._-]/)[0] ?? local;
  const faraCifre = prima.replace(/\d+$/, "");
  if (!faraCifre) return "Elev Python";
  if (faraCifre.toLowerCase().startsWith("madalinagligor")) {
    return "Mădălina G.";
  }
  return faraCifre.charAt(0).toUpperCase() + faraCifre.slice(1);
}

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const { user } = await getUtilizatorCurent();

  if (user) {
    const progres = await getProgresUtilizator(user.id);
    const params = await searchParams;
    const cerut = Array.isArray(params?.clasa) ? params.clasa[0] : params?.clasa;
    const valide: readonly string[] = TOATE_CLASELE;
    const clasaSelectata =
      (cerut && valide.includes(cerut) ? cerut : null) ??
      (progres?.clasa && valide.includes(progres.clasa) ? progres.clasa : null) ??
      "IX";

    if (progres) {
      let provocareRezolvata = false;
      try {
        const supabase = await creeazaClientServer();
        const azi = new Date().toISOString().split("T")[0];
        const { data: provAzi } = await supabase
          .from("provocari_zilnice")
          .select("finalizata")
          .eq("user_id", user.id)
          .eq("data", azi)
          .maybeSingle();
        provocareRezolvata = Boolean(provAzi?.finalizata);
      } catch (err) {
        console.error("Eroare citire provocare zilnica:", err);
      }

      let recapitulare = null;
      try {
        const { getRecapitulareSpatiata } = await import("@/lib/progres");
        recapitulare = await getRecapitulareSpatiata(user.id);
      } catch (err) {
        console.error("Eroare citire recapitulare spatiata:", err);
      }

      return (
        <Dashboard
          prenume={prenumeDinEmail(user.email)}
          progres={progres}
          clasaSelectata={clasaSelectata}
          provocareRezolvata={provocareRezolvata}
          recapitulare={recapitulare}
        />
      );
    }
  }

  const toateArticolele = await getToateArticolele();
  const articoleRecente = toateArticolele.slice(0, 3);

  return (
    <div className="relative min-h-screen font-sans text-[#172033]">
      <FaqJsonLd intrebari={FAQ} />
      <JsonLd date={organizatie()} />
      <JsonLd date={website()} />
      <AnimatiiAcasa />

      {/* PRIMUL ECRAN — promisiunea, alegerea drumului și editorul (momentul principal) */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <h1 className="text-[2.6rem] font-extrabold leading-[1.02] tracking-[-0.02em] text-[#172033] sm:text-6xl [font-family:var(--font-bricolage)]">
              Învață Python <span className="block text-[#306998]">scriind cod</span>
              <span className="block">din prima zi.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-[#3B4252]">
              Lecții scurte în română, cod pe care îl rulezi direct în pagină și exerciții care îți spun pe loc dacă
              ai rezolvat corect.
            </p>

            <h2 className="mt-9 text-[13px] font-bold uppercase tracking-[0.14em] text-[#5F6673]">Cine ești?</h2>
            <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {ALEGERI.map((a) => {
                const Icon = a.Icon;
                return (
                  <li key={a.eticheta}>
                    <Link
                      href={a.href}
                      data-eveniment={a.traseu ? "traseu_ales" : undefined}
                      data-ev-traseu={a.traseu}
                      className={`group flex h-full items-start gap-3 rounded-xl p-3.5 transition-[background-color,box-shadow,border-color] duration-150 ${
                        a.secundar
                          ? "border border-dashed border-[#CFC8BA] hover:border-[#306998]"
                          : "bg-white ring-1 ring-[#E6E0D4] hover:ring-[#306998]"
                      }`}
                    >
                      <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#306998]" strokeWidth={2} />
                      <span className="min-w-0">
                        <span className="block font-bold leading-tight text-[#172033]">{a.eticheta}</span>
                        <span className="mt-0.5 block text-[13px] leading-snug text-[#5F6673]">{a.detaliu}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-sm text-[#5F6673]">
              Fără card și fără instalare. Ai deja cont?{" "}
              <Link href="/login" className="font-bold text-[#172033] underline underline-offset-2">
                Intră în cont
              </Link>
            </p>
          </div>

          <div className="min-w-0 lg:col-span-6 lg:pt-3">
            <HeroCodeRunner />
          </div>
        </div>
      </section>

      {/* CE GĂSEȘTI AICI — cifre calculate din conținut, la build */}
      <section aria-label="Ce găsești pe site" className="border-y border-[#E6E0D4] bg-white">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-y-8 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          {CIFRE.map((c) => (
            <div key={c.eticheta} data-reveal className="px-2">
              <dd className="text-4xl font-extrabold tracking-tight text-[#172033] sm:text-5xl [font-family:var(--font-bricolage)]">
                <span data-numar={c.valoare}>{c.valoare.toLocaleString("ro-RO")}</span>
              </dd>
              <dt className="mt-1 text-sm text-[#5F6673]">{c.eticheta}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* CUM FUNCȚIONEAZĂ — pe desktop, captura rămâne fixată cât parcurgi pașii */}
      <section data-pasi className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <h2 data-reveal className="max-w-xl text-3xl font-extrabold tracking-tight text-[#172033] sm:text-4xl [font-family:var(--font-bricolage)]">
          O lecție, în trei pași
        </h2>
        <div className="mt-10 grid gap-12 lg:mt-0 lg:grid-cols-2 lg:gap-16">
          <ol className="space-y-14 lg:space-y-0">
            {PASI_LECTIE.map((p, i) => (
              <li key={p.titlu} data-pas={i} className="lg:flex lg:min-h-[46vh] lg:flex-col lg:justify-center">
                <span className="text-sm font-bold text-[#306998]">Pasul {i + 1}</span>
                <h3 className="mt-1 text-2xl font-extrabold text-[#172033] [font-family:var(--font-bricolage)]">{p.titlu}</h3>
                <p className="mt-2 max-w-md leading-relaxed text-[#3B4252]">{p.text}</p>
                <Image
                  src={p.imagineMobil.src}
                  alt={p.alt}
                  width={p.imagineMobil.latime}
                  height={p.imagineMobil.inaltime}
                  sizes="(min-width: 1024px) 1px, 100vw"
                  className="mt-6 w-full rounded-xl ring-1 ring-[#E6E0D4] lg:hidden"
                />
              </li>
            ))}
          </ol>
          <div className="relative hidden lg:block">
            <div data-pasi-panou className="sticky top-28 aspect-[4/3]">
              {PASI_LECTIE.map((p, i) => (
                <Image
                  key={p.imagine}
                  src={p.imagine}
                  alt={p.alt}
                  data-pas-imagine={i}
                  width={p.latime}
                  height={p.inaltime}
                  sizes="(min-width: 1024px) 40vw, 1px"
                  className={`absolute inset-0 m-auto max-h-full w-full rounded-xl object-contain object-top shadow-[0_20px_60px_-20px_rgba(23,32,51,0.35)] ring-1 ring-[#E6E0D4] ${
                    i === 0 ? "" : "lg:opacity-0"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="mt-14 flex flex-wrap items-center gap-x-5 gap-y-3 lg:mt-4">
          <Link
            href={traseu("gimnaziu").primaActivitate.href}
            className="rounded-xl bg-[#172033] px-5 py-3 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#2A3852]"
          >
            Deschide o lecție gratuită
          </Link>
          <span className="text-sm text-[#5F6673]">
            Fără cont, progresul rămâne în browser. Cu un cont gratuit, îl regăsești pe orice dispozitiv.
          </span>
        </div>
      </section>

      {/* GHIDURI */}
      {articoleRecente.length > 0 && (
        <section className="border-t border-[#E6E0D4] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="flex items-end justify-between gap-4">
              <h2 data-reveal className="text-3xl font-extrabold tracking-tight text-[#172033] [font-family:var(--font-bricolage)]">
                Ultimele din blog
              </h2>
              <Link href="/blog" className="text-sm font-bold text-[#306998] hover:underline">
                Vezi tot blogul →
              </Link>
            </div>
            <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {articoleRecente.map((a) => (
                <li key={a.slug} data-reveal>
                  <Link href={`/blog/${a.slug}`} className="group block">
                    <Image
                      src={`/og/blog/${a.slug}.png`}
                      alt=""
                      width={1200}
                      height={630}
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                      className="aspect-[1200/630] w-full rounded-xl object-cover ring-1 ring-[#E6E0D4]"
                    />
                    <h3 className="mt-4 font-bold leading-snug text-[#172033] group-hover:text-[#306998]">{a.titlu}</h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-[#5F6673]">{a.descriere}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ÎNTREBĂRI ȘI CONT — un singur final */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#172033] [font-family:var(--font-bricolage)]">
              Întrebări frecvente
            </h2>
            <div className="mt-6 divide-y divide-[#E6E0D4] border-y border-[#E6E0D4]">
              {FAQ.map((f) => (
                <details key={f.intrebare} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-[#172033]">
                    <span>{f.intrebare}</span>
                    <Plus aria-hidden="true" className="h-5 w-5 shrink-0 text-[#306998] transition-transform duration-200 group-open:rotate-45" />
                  </summary>
                  <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#3B4252]">{f.raspuns}</p>
                </details>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#172033] p-7 text-white sm:p-9">
              <h2 className="text-2xl font-extrabold [font-family:var(--font-bricolage)]">Păstrează-ți progresul</h2>
              <p className="mt-2 leading-relaxed text-white/80">
                Cu un cont gratuit, exercițiile rezolvate și testele trecute te așteaptă pe orice dispozitiv. Durează sub
                un minut, cu Google sau cu emailul.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/inregistrare"
                  data-eveniment="cta_creeaza_cont"
                  data-ev-loc="final"
                  className="rounded-xl bg-[#FFD43B] px-5 py-3 font-extrabold text-[#172033] transition-colors duration-150 hover:bg-[#FFE27A]"
                >
                  Creează cont gratuit
                </Link>
                <Link
                  href="/login"
                  className="rounded-xl border border-white/25 px-5 py-3 font-bold text-white transition-colors duration-150 hover:border-white/60"
                >
                  Am deja cont
                </Link>
              </div>
            </div>
            <div className="mt-8">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
