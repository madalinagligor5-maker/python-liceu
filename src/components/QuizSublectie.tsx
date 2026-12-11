"use client";

import { useState, useTransition } from "react";
import IndemnCont from "@/components/auth/IndemnCont";
import type { IntrebareQuiz } from "@/lib/quizSublectii";
import { finalizeazaSublectie, type RezultatFinalizare } from "@/app/actions/progres";
import IconLectieBlocata from "@/components/icons/IconLectieBlocata";
import IconStreak from "@/components/icons/IconStreak";
import CelebrareModul from "@/components/CelebrareModul";
import { marcheazaPasReusit, pragPromovare } from "@/lib/progresLocal";
import { trimiteEveniment, trimiteOData } from "@/lib/analytics";
import { Brain } from "lucide-react";

const PRAGURI_STREAK = new Set([7, 30, 100]);

type Props = {
  intrebari: IntrebareQuiz[];
  clasa: string;
  sublectieCod: string;
  autentificat?: boolean;
  deblocat?: boolean;
};

const LITERE = ["a", "b", "c", "d"];

export default function QuizSublectie({
  intrebari,
  clasa,
  sublectieCod,
  autentificat = false,
  deblocat = true,
}: Props) {
  const [raspunsuri, setRaspunsuri] = useState<Record<number, number>>({});
  const [dezvaltat, setDezvaltat] = useState(false);
  const [rezultat, setRezultat] = useState<RezultatFinalizare | null>(null);
  const [inLucru, startTransition] = useTransition();

  const scorLocal = intrebari.reduce(
    (acc, intrebare, i) => acc + (raspunsuri[i] === intrebare.corect ? 1 : 0),
    0
  );
  const toateCompletate = intrebari.every((_, i) => raspunsuri[i] !== undefined);
  const poateSalva = autentificat && Boolean(intrebari.length);

  const prag = pragPromovare(intrebari.length);

  function verifica() {
    setDezvaltat(true);
    const trecut = scorLocal >= prag;
    if (trecut) marcheazaPasReusit(sublectieCod);
    // Testul de verificare e ultimul pas al modulului: trecut = modul terminat.
    trimiteEveniment("test_verificare", { cod: sublectieCod, trecut });
    if (trecut) {
      const modul = sublectieCod.split(".").slice(0, -1).join(".");
      trimiteOData(`modul_${sublectieCod}`, "modul_terminat", { modul, cod: sublectieCod });
    }
    if (!poateSalva) return;
    startTransition(async () => {
      const r = await finalizeazaSublectie(clasa, sublectieCod, raspunsuri);
      setRezultat(r);
    });
  }

  function reseteaza() {
    setRaspunsuri({});
    setDezvaltat(false);
    setRezultat(null);
  }

  return (
    <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-sm">
      {!deblocat ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <IconLectieBlocata className="h-8 w-8 text-foreground/65" />
          <h3 className="text-lg font-bold text-foreground">
            Rezolvă mai întâi exercițiile
          </h3>
          <p className="max-w-sm text-sm text-foreground/65">
            Ca să fii sigur că ai înțeles, completează exercițiile de mai sus.
            Abia apoi se deblochează quiz-ul de verificare.
          </p>
        </div>
      ) : (
      <>
      <div className="flex items-center gap-2">
        <Brain aria-hidden="true" className="h-6 w-6 shrink-0 text-[#306998]" />
        <h3 className="text-lg font-bold text-foreground">Verifică-ți înțelegerea</h3>
      </div>
      <p className="mt-1 text-sm text-foreground/65">
        Răspunde la cele {intrebari.length} întrebări, apoi apasă „Verifică răspunsurile”. Pasul e
        trecut de la {prag} răspunsuri corecte.
      </p>

      <div className="mt-5 space-y-6">
        {intrebari.map((intrebare, i) => {
          const selectat = raspunsuri[i];
          const raspunsDat = selectat !== undefined;
          return (
            <fieldset key={i} className="rounded-xl border border-black/5 bg-brand-light/30 p-4">
              <legend className="px-1 text-sm font-semibold text-foreground">
                {i + 1}. <TextCuCod text={intrebare.intrebare} />
              </legend>

              <div className="mt-3 space-y-2">
                {intrebare.variante.map((varianta, j) => {
                  const eCorect = j === intrebare.corect;
                  const eSelectat = selectat === j;
                  const arataBine = dezvaltat && eCorect;
                  const arataRau = dezvaltat && eSelectat && !eCorect;

                  return (
                    <button
                      type="button"
                      key={j}
                      disabled={inLucru}
                      onClick={() => {
                        setRaspunsuri((prev) => ({ ...prev, [i]: j }));
                        setRezultat(null);
                      }}
                      className={[
                        "flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm transition",
                        arataBine
                          ? "border-success bg-success/10 text-success"
                          : arataRau
                            ? "border-red-400 bg-red-50 text-red-600"
                            : eSelectat
                              ? "border-brand bg-brand-light text-brand-dark"
                              : "border-black/10 text-foreground/80 hover:border-brand/50",
                      ].join(" ")}
                    >
                      <span
                        className={[
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold",
                          arataBine
                            ? "border-success text-success"
                            : arataRau
                              ? "border-red-500 bg-red-500 text-white font-black"
                              : eSelectat
                                ? "border-amber-400 bg-amber-400 text-slate-950 font-black"
                                : "border-black/20 text-foreground/70",
                        ].join(" ")}
                      >
                        {LITERE[j] ?? j + 1}
                      </span>
                      <span><TextCuCod text={varianta} /></span>
                      {arataBine && <span className="ml-auto text-success font-bold">✓</span>}
                      {arataRau && <span className="ml-auto text-red-600 font-bold">✗</span>}
                    </button>
                  );
                })}
              </div>

              {dezvaltat && !raspunsDat && (
                <p className="mt-2 text-xs italic text-foreground/65">
                  N-ai selectat un răspuns pentru această întrebare.
                </p>
              )}

              {dezvaltat && intrebare.explicatie && (
                <p className="mt-3 rounded-lg border border-brand-border bg-brand-light/50 px-3 py-2 text-xs leading-relaxed text-foreground/80">
                  <span className="font-semibold text-brand-dark">De ce: </span>
                  <TextCuCod text={intrebare.explicatie} />
                </p>
              )}
            </fieldset>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {!dezvaltat ? (
          <button
            type="button"
            disabled={!toateCompletate || inLucru}
            onClick={verifica}
            className="rounded-lg bg-amber-400 hover:bg-amber-500 px-5 py-2.5 text-sm font-black text-slate-950 transition disabled:cursor-not-allowed disabled:opacity-40"
          >
            Verifică răspunsurile
          </button>
        ) : (
          <button
            type="button"
            disabled={inLucru}
            onClick={reseteaza}
            className="rounded-lg border border-black/10 px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-brand"
          >
            Încearcă din nou
          </button>
        )}

        {dezvaltat && (
          <span className="text-sm font-semibold text-foreground/70">
            Scor: {scorLocal} / {intrebari.length}
          </span>
        )}
      </div>

      {rezultat?.ok && (
        <>
          <div
            className="mt-4 rounded-xl border border-success/30 bg-success/10 p-4"
            role="status"
            aria-live="polite"
          >
            <p className="flex flex-wrap items-center gap-1 text-sm font-semibold text-foreground">
              Felicitări! +{rezultat.xpCastigat} XP · total {rezultat.xpTotal} XP · nivel {rezultat.nivel}
              {rezultat.streakZile > 0 && (
                <span className="inline-flex items-center gap-1">
                  · <IconStreak className="h-4 w-4 text-amber-500" /> {rezultat.streakZile} zile
                </span>
              )}
            </p>
          </div>

          {PRAGURI_STREAK.has(rezultat.streakZile) ? (
            <CelebrareModul
              key={`streak-${rezultat.streakZile}`}
              xp={rezultat.xpCastigat}
              titlu={`${rezultat.streakZile} zile la rând! Ești pe val.`}
              icon={IconStreak}
              eticheta="Streak activ!"
            />
          ) : (
            <CelebrareModul key="modul" xp={rezultat.xpCastigat} titlu="Sublecție finalizată cu succes!" />
          )}
        </>
      )}

      {rezultat && !rezultat.ok && (
        <p className="mt-4 text-sm text-red-600" role="status" aria-live="polite">
          {rezultat.eroare}
        </p>
      )}

      {dezvaltat && !poateSalva && (
        <p className="mt-4 text-xs text-foreground/70">
          {scorLocal >= prag
            ? "Pas trecut. Fără cont, rezultatul se reține doar în acest browser. "
            : `Ai nevoie de ${prag} răspunsuri corecte ca pasul să fie trecut. `}
          <IndemnCont text="ca să-ți salvezi progresul în cont și să câștigi XP." />
        </p>
      )}
      </>
      )}
    </div>
  );
}

/** Textul întrebărilor poate conține cod între backticks: îl afișăm formatat, nu cu ` la vedere. */
function TextCuCod({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((bucata, i) =>
        bucata.startsWith("`") && bucata.endsWith("`") && bucata.length > 2 ? (
          <code key={i} className="cod-inline">
            {bucata.slice(1, -1)}
          </code>
        ) : (
          bucata
        )
      )}
    </>
  );
}
