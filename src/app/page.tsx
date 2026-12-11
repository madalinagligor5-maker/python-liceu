import Link from "next/link";
import HeroCodeRunner from "@/components/HeroCodeRunner";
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
  { titlu: "Citești o explicație scurtă", text: "În română, cu exemple de cod pe care le rulezi cu un clic." },
  { titlu: "Scrii cod direct în pagină", text: "Fără instalare. Când apare o eroare, primești și explicația ei." },
  { titlu: "Verifici ce ai înțeles", text: "Exerciții verificate automat și un test scurt la finalul modulului." },
];

type Alegere = {
  icon: string;
  eticheta: string;
  detaliu: string;
  href: string;
  traseu?: string;
  secundar?: boolean;
};

const ALEGERI: Alegere[] = [
  { icon: "🎮", eticheta: "Copil", detaliu: "clasele I–IV, prin jocuri", href: "/kids", traseu: "kids" },
  { icon: "🌱", eticheta: "Gimnaziu", detaliu: "clasele VII–VIII, gratuit", href: "/curriculum/VII/primii-pasi-in-python/VII.1.1", traseu: "gimnaziu" },
  { icon: "🎓", eticheta: "Liceu", detaliu: "clasele IX–XII, pe programă", href: "/curriculum", traseu: "liceu" },
  { icon: "🚀", eticheta: "Adult", detaliu: "Python de la zero", href: "/curs-practic/ce-e-programarea-si-de-ce-python/CP1.1.1", traseu: "curs-practic" },
  { icon: "🧑‍🏫", eticheta: "Profesor", detaliu: "titularizare și materiale", href: "/titularizare-informatica" },
  { icon: "🧭", eticheta: "Nu știu încă", detaliu: "te ajutăm să alegi", href: "/start", secundar: true },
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
    <div className="text-[#172033] min-h-screen relative overflow-hidden font-sans">
      <FaqJsonLd intrebari={FAQ} />
      <JsonLd date={organizatie()} />
      <JsonLd date={website()} />
      <div className="animate-floatSubtle pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[900px] max-w-full rounded-full bg-gradient-to-tr from-amber-200/30 via-amber-100/40 to-yellow-100/30 blur-[130px]" />

      {/* HERO — prezentare scurtă și alegerea drumului, în primul ecran */}
      <section className="relative mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="enter-slide-up lg:col-span-7">
            <h1 className="text-4xl font-black leading-[1.08] tracking-tight text-[#1E2430] sm:text-5xl [font-family:var(--font-fraunces)]">
              Învață Python pas cu pas, <span className="text-amber-700">direct în browser.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-[#3B4252]">
              Lecții scurte în română, cod pe care îl rulezi pe loc și exerciții verificate automat. Fără instalare.
            </p>

            <h2 className="mt-8 text-sm font-black uppercase tracking-widest text-[#525B6C]">Cine ești?</h2>
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {ALEGERI.map((a) => (
                <li key={a.eticheta}>
                  <Link
                    href={a.href}
                    data-eveniment={a.traseu ? "traseu_ales" : undefined}
                    data-ev-traseu={a.traseu}
                    className={`flex h-full flex-col rounded-2xl p-4 transition active:scale-[0.98] ${
                      a.secundar
                        ? "border border-dashed border-[#D9D3C7] hover:border-amber-400"
                        : "bg-white shadow-sm ring-1 ring-[#EBE7DF] hover:-translate-y-0.5 hover:shadow-md hover:ring-amber-400"
                    }`}
                  >
                    <span aria-hidden="true" className="text-2xl">
                      {a.icon}
                    </span>
                    <span className="mt-2 font-black text-[#1E2430]">{a.eticheta}</span>
                    <span className="mt-0.5 text-xs text-[#525B6C]">{a.detaliu}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-[#525B6C]">
              Fără card. Ai deja cont?{" "}
              <Link href="/login" className="font-bold text-[#172033] underline underline-offset-2">
                Intră în cont
              </Link>
            </p>
          </div>

          <div className="enter-slide-up enter-delay-1 min-w-0 rounded-2xl shadow-depth-lg lg:col-span-5">
            <HeroCodeRunner />
          </div>
        </div>
      </section>

      {/* CUM FUNCȚIONEAZĂ */}
      <section className="bg-white/60 border-y border-[#EBE7DF]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-black text-[#1E2430] [font-family:var(--font-fraunces)]">
            Cum funcționează o lecție
          </h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {PASI_LECTIE.map((p, i) => (
              <li key={p.titlu}>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 text-sm font-black text-slate-950">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-black text-[#1E2430]">{p.titlu}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#525B6C]">{p.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href={traseu("gimnaziu").primaActivitate.href}
              className="rounded-xl bg-[#172033] px-5 py-3 text-sm font-black text-white transition hover:bg-[#2A3852]"
            >
              Vezi o lecție gratuită →
            </Link>
            <p className="text-sm text-[#525B6C]">
              Fără cont, progresul rămâne în browser. Cu un cont gratuit, îl regăsești pe orice dispozitiv.
            </p>
          </div>
        </div>
      </section>

      {/* ULTIMELE DIN BLOG */}
      {articoleRecente.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1E2430] [font-family:var(--font-fraunces)]">
                Ultimele din blog
              </h2>
            </div>
            <Link
              href="/blog"
              className="hidden sm:inline-block text-sm font-bold text-brand hover:text-brand-dark whitespace-nowrap"
            >
              Vezi tot blogul →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {articoleRecente.map((a) => (
                <Link
                  key={a.slug}
                  href={`/blog/${a.slug}`}
                  className="hover-glow-brand block h-full rounded-3xl border border-[#EBE7DF] bg-white p-6 shadow-depth-sm transition-all"
                >
                  <h3 className="text-base font-black text-[#1E2430] leading-snug">{a.titlu}</h3>
                  <p className="mt-2 text-xs text-[#525B6C] leading-relaxed line-clamp-3">{a.descriere}</p>
                </Link>
            ))}
          </div>

          <Link
            href="/blog"
            className="mt-6 inline-block sm:hidden text-sm font-bold text-brand hover:text-brand-dark"
          >
            Vezi tot blogul →
          </Link>
        </section>
      )}

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8 border-t border-[#EBE7DF]">
        <h2 className="text-2xl font-black text-[#1E2430] text-center mb-10 sm:text-3xl [font-family:var(--font-fraunces)]">
          Întrebări frecvente
        </h2>
        <div className="space-y-4">
          {FAQ.map((f) => (
              <details
                key={f.intrebare} className="group rounded-2xl border border-[#EBE7DF] bg-white p-5 font-sans shadow-depth-sm open:shadow-depth-md transition-shadow">
                <summary className="cursor-pointer font-bold text-[#1E2430] text-sm sm:text-base flex items-center justify-between">
                  <span>{f.intrebare}</span>
                  <span className="text-amber-500 text-xl group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-xs sm:text-sm text-[#525B6C] leading-relaxed">{f.raspuns}</p>
              </details>
          ))}
        </div>
      </section>

      {/* CONT GRATUIT */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="rounded-[1.75rem] bg-[#172033] px-6 py-10 text-center text-white sm:px-10">
          <h2 className="text-2xl sm:text-3xl font-black [font-family:var(--font-fraunces)]">
            Creează-ți contul gratuit
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-white/85">
            Progresul îți rămâne salvat, primești XP și insigne și afli primul de reduceri.
            Durează sub un minut, cu Google sau cu emailul.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/inregistrare"
              data-eveniment="cta_creeaza_cont"
              data-ev-loc="banda_cont"
              className="rounded-xl bg-amber-400 px-7 py-3.5 text-base font-black text-[#172033] shadow-sm transition hover:bg-amber-300"
            >
              Creează cont gratuit
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-white/30 px-7 py-3.5 text-base font-bold text-white transition hover:border-white/70"
            >
              Am deja cont
            </Link>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <NewsletterForm />
      </section>
    </div>
  );
}
