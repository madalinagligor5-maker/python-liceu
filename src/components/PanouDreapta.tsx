"use client";

import { useState } from "react";
import { valideazaProvocareZilnica } from "@/app/actions/gamification";

export function CardProvocareZilei({
  intrebare,
  variante,
  corect,
  xp,
  deblocata,
  dejaRezolvata,
}: {
  intrebare: string;
  variante: string[];
  corect: number;
  xp: number;
  deblocata: boolean;
  dejaRezolvata: boolean;
}) {
  const [selectat, setSelectat] = useState<number | null>(null);
  const [rezolvata, setRezolvata] = useState(dejaRezolvata);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    dejaRezolvata ? { ok: true, text: "Ai rezolvat provocarea de azi. +50 XP în cont." } : null
  );
  const [loading, setLoading] = useState(false);

  const handleAlegeVarianta = async (index: number) => {
    if (rezolvata || loading) return;
    setSelectat(index);
    
    if (index !== corect) {
      setFeedback({ ok: false, text: "Nu e corect. Mai citește o dată enunțul și încearcă din nou." });
      return;
    }

    setLoading(true);
    try {
      const res = await valideazaProvocareZilnica(index);
      if (res.ok) {
        setRezolvata(true);
        setFeedback({ ok: true, text: res.mesaj });
      } else {
        setFeedback({ ok: false, text: res.mesaj });
      }
    } catch (e) {
      console.error(e);
      setFeedback({ ok: false, text: "A apărut o problemă la comunicarea cu serverul." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-foreground">
          Provocarea zilei
        </h3>
        <span className="text-xs font-semibold text-[#5F6673]">+{xp} XP</span>
      </div>

      <p className="mt-3 text-sm font-semibold text-foreground/90 leading-relaxed">
        {intrebare}
      </p>

      {deblocata ? (
        <div className="mt-4 space-y-2">
          {variante.map((varText, idx) => {
            let btnClass = "w-full text-left rounded-xl border border-black/10 px-4 py-2.5 text-xs font-medium bg-white hover:bg-slate-50 transition cursor-pointer";
            if (selectat === idx) {
              if (idx === corect) {
                btnClass = "w-full text-left rounded-xl border border-success/40 bg-success/15 px-4 py-2.5 text-xs font-bold text-success-dark transition";
              } else {
                btnClass = "w-full text-left rounded-xl border-2 border-red-500/40 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 transition";
              }
            } else if (rezolvata && idx === corect) {
              // Evidențiem varianta corectă după rezolvare
              btnClass = "w-full text-left rounded-xl border border-success/40 bg-success/10 px-4 py-2.5 text-xs font-bold text-success-dark transition";
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={rezolvata || loading}
                onClick={() => handleAlegeVarianta(idx)}
                className={btnClass}
              >
                {String.fromCharCode(97 + idx)}) {varText}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 rounded-xl bg-surface px-4 py-3 text-center text-xs text-muted leading-relaxed italic border border-black/5">
          Termină cel puțin o lecție din platformă pentru a debloca quiz-urile zilnice de antrenament.
        </p>
      )}

      {feedback && (
        <div
          className={`mt-4 rounded-xl px-4 py-3 text-xs font-semibold leading-relaxed border ${
            feedback.ok
              ? "bg-success/15 border-success/20 text-success-dark"
              : "bg-red-50 border-red-100 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
}

export function CardRecapitulareSpatiata({
  sublectieSlug,
  intrebare,
  variante,
  corect,
  xp = 20,
}: {
  sublectieSlug: string;
  intrebare: string;
  variante: string[];
  corect: number;
  xp?: number;
}) {
  const [selectat, setSelectat] = useState<number | null>(null);
  const [rezolvata, setRezolvata] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleValideaza = async (index: number) => {
    if (rezolvata || loading) return;
    setSelectat(index);
    setLoading(true);

    try {
      const { valideazaRecapitulareSpatiata } = await import("@/app/actions/gamification");
      const res = await valideazaRecapitulareSpatiata(sublectieSlug, index);
      setFeedback({ ok: res.ok, text: res.mesaj });
      if (res.ok) setRezolvata(true);
    } catch (e) {
      console.error(e);
      setFeedback({ ok: false, text: "Eroare la procesarea răspunsului." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#172033]">
          Recapitulare de azi
        </h3>
        <span className="text-xs font-semibold text-[#5F6673]">+{xp} XP</span>
      </div>

      <p className="mt-1 text-xs text-[#5F6673]">O întrebare dintr-o lecție terminată mai demult.</p>

      <p className="mt-3 text-sm font-semibold text-slate-800 leading-relaxed">
        {intrebare}
      </p>

      <div className="mt-3 space-y-2">
        {variante.map((varText, idx) => {
          let btnClass = "w-full text-left rounded-xl border border-slate-200 bg-white hover:bg-[#FAF7F0] p-2.5 text-xs font-medium transition cursor-pointer text-slate-800";
          if (selectat === idx) {
            btnClass = idx === corect
              ? "w-full text-left rounded-xl border border-emerald-500 bg-emerald-50 p-2.5 text-xs font-bold text-emerald-900"
              : "w-full text-left rounded-xl border border-red-400 bg-red-50 p-2.5 text-xs font-bold text-red-900";
          } else if (rezolvata && idx === corect) {
            btnClass = "w-full text-left rounded-xl border border-emerald-400 bg-emerald-50/50 p-2.5 text-xs font-bold text-emerald-900";
          }

          return (
            <button
              key={idx}
              disabled={rezolvata || loading}
              onClick={() => handleValideaza(idx)}
              className={btnClass}
            >
              {String.fromCharCode(97 + idx)}) {varText}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`mt-3 rounded-xl p-3 text-xs font-semibold leading-relaxed border ${
            feedback.ok
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
}
