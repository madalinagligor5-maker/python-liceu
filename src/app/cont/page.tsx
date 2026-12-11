import { numeClasa } from "@/lib/curriculum";
import Link from "next/link";
import type { Metadata } from "next";
import { FARA_INDEXARE } from "@/lib/seo";
import { redirect } from "next/navigation";
import { getUtilizatorCurent } from "@/lib/subscription";
import { areAccesPlatit } from "@/lib/accesPlatit";
import { creeazaClientServer } from "@/lib/supabase/server";
import SignOutButton from "@/components/auth/SignOutButton";
import GestioneazaAbonamentButton from "@/components/auth/GestioneazaAbonamentButton";
import { Award, BookOpen, CalendarCheck, CircleCheckBig, Eye, Flame, GraduationCap, type LucideIcon } from "lucide-react";
import AcordMarketing from "@/components/auth/AcordMarketing";

export const metadata: Metadata = {
  title: "Contul meu",
  robots: FARA_INDEXARE,
};

const STATUS_LABEL: Record<string, { text: string; className: string; desc: string }> = {
  active: {
    text: "Abonament activ",
    className: "border-emerald-200 bg-emerald-50/60",
    desc: "Ai acces la tot: lecțiile, exercițiile și materialele de liceu, plus Cursul practic de Python.",
  },
  past_due: {
    text: "Plată restantă",
    className: "border-amber-200 bg-amber-50/60",
    desc: "Ultima plată a eșuat. Te rugăm să actualizezi datele cardului în portal pentru a nu pierde accesul.",
  },
  canceled: {
    text: "Abonament anulat",
    className: "border-red-200 bg-red-50/60",
    desc: "Abonamentul tău a fost anulat. Vei mai avea acces premium până la expirarea perioadei curente.",
  },
  none: {
    text: "Cont gratuit",
    className: "border-black/10 bg-white",
    desc: "Momentan ai acces doar la lecțiile gratuite. Un abonament deblochează tot: lecțiile de liceu și Cursul practic de Python.",
  },
};

const LISTA_INSIGNE: { slug: string; nume: string; descriere: string; Iconita: LucideIcon }[] = [
  { slug: "prima-lectie", nume: "Prima lecție", descriere: "Ai terminat prima lecție", Iconita: Award },
  { slug: "cinci-lectii", nume: "5 lecții", descriere: "Ai terminat 5 lecții", Iconita: BookOpen },
  { slug: "zece-lectii", nume: "10 lecții", descriere: "Ai terminat 10 lecții diferite", Iconita: GraduationCap },
  { slug: "serie-3-zile", nume: "3 zile la rând", descriere: "Ai învățat 3 zile consecutiv", Iconita: CalendarCheck },
  { slug: "serie-7-zile", nume: "7 zile la rând", descriere: "Ai învățat 7 zile consecutiv", Iconita: Flame },
  { slug: "quiz-perfect", nume: "Test perfect", descriere: "Ai răspuns corect la toate întrebările unui test", Iconita: CircleCheckBig },
  { slug: "predictie-reusita", nume: "Predicție corectă", descriere: "Ai anticipat corect rezultatul unui program", Iconita: Eye },
];

export default async function ContPage() {
  const { user, meta } = await getUtilizatorCurent();

  if (!user || !meta) {
    redirect("/login?redirect=/cont");
  }

  // Contul de elev si cel de profesor sunt complet separate — un profesor
  // aprobat nu trebuie sa vada vreodata dashboard-ul de elev (XP, abonament,
  // insigne nu au sens pentru el).
  if (meta.rol === "profesor_aprobat") {
    redirect("/profesor/planificari");
  }

  // Un singur abonament dă acces la tot (liceu + Curs practic de Python).
  // Afișăm datele abonamentului care e activ; fără abonament activ, pe cel
  // care are o stare (ex. plată restantă).
  const activ = await areAccesPlatit(user, meta);
  const dinCurs =
    meta.subscriptionStatus !== "active" &&
    (meta.cursStatus === "active" || (meta.subscriptionStatus === "none" && meta.cursStatus !== "none"));
  const stareAbonament = activ ? "active" : dinCurs ? meta.cursStatus : meta.subscriptionStatus;
  const anulareLaFinal = dinCurs ? meta.cursCancelAtPeriodEnd : meta.cancelAtPeriodEnd;
  const finalPerioada = dinCurs ? meta.cursCurrentPeriodEnd : meta.subscriptionCurrentPeriodEnd;

  // Preluăm insigne din DB
  const insigneDetinute: Set<string> = new Set();
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const supabase = await creeazaClientServer();
      const { data } = await supabase
        .from("insigne_utilizator")
        .select("insigna_slug")
        .eq("user_id", user.id);
      
      if (data) {
        data.forEach((row) => insigneDetinute.add(row.insigna_slug));
      }
    } catch (e) {
      console.error("Eroare incarcare insigne:", e);
    }
  }

  const seAnuleazaLaFinal = stareAbonament === "active" && anulareLaFinal;
  const status = seAnuleazaLaFinal
    ? {
        text: "Abonament activ — nu se reînnoiește",
        className: "border-amber-200 bg-amber-50/60",
        desc: "Ai anulat reînnoirea automată. Păstrezi acces Premium până la finalul perioadei plătite curente, apoi contul trece automat pe versiunea gratuită.",
      }
    : STATUS_LABEL[stareAbonament ?? "none"];
  
  const dataReinnoire = finalPerioada
    ? new Date(finalPerioada).toLocaleDateString("ro-RO", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  // Calcule pentru nivel și progress bar
  const xpTotal = meta.xpTotal;
  const nivel = meta.nivel;
  const xpNivelCurent = Math.pow(nivel - 1, 2) * 100;
  const xpNivelUrmator = Math.pow(nivel, 2) * 100;
  const totalXpNivel = xpNivelUrmator - xpNivelCurent;
  const xpCurentInNivel = Math.max(0, xpTotal - xpNivelCurent);
  const procentajNivel = Math.min(100, Math.round((xpCurentInNivel / totalXpNivel) * 100));

  // Curățare prenume pentru afișare prietenoasă
  const curataPrenume = (emailStr: string): string => {
    const local = emailStr.split("@")[0] ?? "";
    const prima = local.split(/[._-]/)[0] ?? local;
    const faraCifre = prima.replace(/\d+$/, "");
    if (!faraCifre) return "Elev Python";
    if (faraCifre.toLowerCase().startsWith("madalinagligor")) {
      return "Mădălina G.";
    }
    return faraCifre.charAt(0).toUpperCase() + faraCifre.slice(1);
  };

  const numeAfisare = curataPrenume(user.email);

  const statistici = [
    { eticheta: "XP", valoare: `${xpTotal}` },
    { eticheta: "zile la rând", valoare: `${meta.streakZile}` },
    { eticheta: "insigne", valoare: `${insigneDetinute.size} / ${LISTA_INSIGNE.length}` },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header>
        <p className="text-sm text-[#5F6673]">{user.email}</p>
        <h1 className="mt-1 text-3xl font-black text-[#172033] sm:text-4xl [font-family:var(--font-bricolage)]">{numeAfisare}</h1>
        <p className="mt-1 text-[#5F6673]">
          {numeClasa(meta.clasa || "IX")} · nivelul {nivel}
        </p>
        <div className="mt-4 max-w-sm">
          <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.07]" aria-hidden="true">
            <div className="h-full rounded-full bg-[#306998]" style={{ width: `${procentajNivel}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-[#5F6673]">
            {xpTotal} / {xpNivelUrmator} XP · încă {Math.max(0, xpNivelUrmator - xpTotal)} XP până la nivelul {nivel + 1}
          </p>
        </div>
        <dl className="mt-6 grid max-w-md grid-cols-3 border-y border-black/10">
          {statistici.map((st) => (
            <div key={st.eticheta} className="border-r border-black/10 py-4 pr-3 last:border-r-0 [&:not(:first-child)]:pl-4">
              <dt className="text-xs text-[#5F6673]">{st.eticheta}</dt>
              <dd className="mt-0.5 text-2xl font-black text-[#172033] [font-family:var(--font-bricolage)]">{st.valoare}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section className="mt-10" aria-labelledby="abonament-titlu">
        <h2 id="abonament-titlu" className="text-lg font-black text-[#172033] [font-family:var(--font-bricolage)]">Abonament</h2>
        <div className={`mt-3 rounded-2xl border p-5 ${status.className}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-bold text-[#172033]">{status.text}</p>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#5F6673]">{status.desc}</p>
              {dataReinnoire && (
                <p className="mt-2 text-sm text-[#5F6673]">
                  {seAnuleazaLaFinal
                    ? "Acces până pe"
                    : stareAbonament === "active"
                      ? "Următoarea plată pe"
                      : "Expiră pe"}{" "}
                  <span className="font-semibold text-[#172033]">{dataReinnoire}</span>
                </p>
              )}
              {stareAbonament === "active" && (
                <p className="mt-3 text-sm font-semibold">
                  <Link href="/curs-practic" className="text-[#306998] hover:underline">
                    Mergi la Cursul practic de Python →
                  </Link>
                </p>
              )}
            </div>
            <div className="shrink-0">
              {stareAbonament === "active" || meta.stripeCustomerId ? (
                <GestioneazaAbonamentButton />
              ) : (
                <Link
                  href="/preturi"
                  className="inline-block rounded-xl bg-[#FFD43B] px-5 py-3 text-sm font-black text-[#172033] transition hover:bg-[#F5C518]"
                >
                  Vezi abonamentul
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <AcordMarketing initial={user.acceptMarketing} />

      <section className="mt-10" aria-labelledby="insigne-titlu">
        <h2 id="insigne-titlu" className="text-lg font-black text-[#172033] [font-family:var(--font-bricolage)]">Insigne</h2>
        <p className="mt-1 text-sm text-[#5F6673]">Se obțin terminând lecții, răspunzând corect la teste și învățând mai multe zile la rând.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {LISTA_INSIGNE.map((badge) => {
            const obtinuta = insigneDetinute.has(badge.slug);
            return (
              <li
                key={badge.slug}
                className={`flex items-center gap-3 rounded-2xl border p-4 ${
                  obtinuta ? "border-[#306998]/30 bg-[#EEF4FA]" : "border-black/10 bg-white"
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    obtinuta ? "bg-[#306998] text-white" : "bg-black/[0.05] text-[#172033]/35"
                  }`}
                >
                  <badge.Iconita aria-hidden="true" className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className={`block text-sm font-bold ${obtinuta ? "text-[#172033]" : "text-[#172033]/55"}`}>{badge.nume}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-[#5F6673]">
                    {obtinuta ? badge.descriere : `Neobținută: ${badge.descriere.charAt(0).toLowerCase()}${badge.descriere.slice(1)}`}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-6">
        <Link href="/" className="text-sm font-semibold text-[#306998] hover:underline">
          ← Înapoi la panou
        </Link>
        <SignOutButton className="rounded-xl border border-black/10 bg-white px-5 py-2.5 text-sm font-semibold text-[#172033]/80 transition hover:border-red-300 hover:text-red-600" />
      </div>
    </div>
  );
}
