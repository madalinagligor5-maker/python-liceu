"use client";

import { useState } from "react";
import { intreabaAsistentDemo } from "@/app/actions/ai-demo";
import { Bot } from "lucide-react";

export default function AiAssistantWidget() {
  const [deschis, setDeschis] = useState(false);
  const [intrebare, setIntrebare] = useState("");
  const [raspuns, setRaspuns] = useState<string | null>(null);
  const [eroare, setEroare] = useState<string | null>(null);
  const [seIncarca, setSeIncarca] = useState(false);

  const intreaba = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!intrebare.trim() || seIncarca) return;

    setSeIncarca(true);
    setRaspuns(null);
    setEroare(null);

    try {
      const res = await intreabaAsistentDemo(intrebare);
      if (res.ok && res.raspuns) {
        setRaspuns(res.raspuns);
      } else {
        setEroare(res.eroare ?? "A apărut o eroare la comunicarea cu asistentul AI.");
      }
    } catch (err) {
      console.error("Eroare AI Widget:", err);
      setEroare("Serviciul AI este temporar indisponibil. Încearcă din nou mai târziu.");
    } finally {
      setSeIncarca(false);
    }
  };

  return (
    <div className="rounded-2xl border border-black/10 bg-white p-4 text-[#172033]">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FA] text-[#306998]">
          <Bot aria-hidden="true" className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-extrabold text-slate-950 text-sm">Asistent AI (demo)</h3>
          <p className="text-xs text-slate-600 font-medium leading-snug">
            Pune o întrebare scurtă despre Python. Răspunsurile sunt generate automat și pot conține greșeli.
          </p>
        </div>
      </div>

      {!deschis ? (
        <button
          onClick={() => setDeschis(true)}
          className="mt-3.5 w-full rounded-xl bg-[#172033] py-2.5 text-xs font-bold text-white transition hover:bg-[#2A3852]"
        >
          Pune o întrebare
        </button>
      ) : (
        <form onSubmit={intreaba} className="mt-3.5 space-y-2.5">
          <label htmlFor="ai-demo-intrebare" className="sr-only">
            Întrebarea ta despre Python
          </label>
          <input
            id="ai-demo-intrebare"
            type="text"
            value={intrebare}
            onChange={(e) => setIntrebare(e.target.value)}
            placeholder="Ex: Cum funcționează bucla for?"
            maxLength={300}
            className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#306998]"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={seIncarca || !intrebare.trim()}
              className="flex-1 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs py-2 transition shadow-xs disabled:opacity-50"
            >
              {seIncarca ? "Se generează…" : "Trimite întrebarea"}
            </button>
            <button
              type="button"
              onClick={() => {
                setDeschis(false);
                setRaspuns(null);
                setEroare(null);
              }}
              aria-label="Închide asistentul"
              className="rounded-xl bg-slate-100 text-slate-700 px-3 py-2 text-xs hover:bg-slate-200"
            >
              ✕
            </button>
          </div>

          {raspuns && (
            <div className="rounded-xl border border-[#306998]/20 bg-[#EEF4FA] p-3 text-xs leading-relaxed text-[#172033]">
              <strong>Răspuns:</strong> {raspuns}
            </div>
          )}

          {eroare && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 font-sans leading-relaxed animate-fadeIn">
              {eroare}
            </div>
          )}

          <p className="text-[11px] text-slate-600 text-center font-medium pt-1">
            Demo: 1 întrebare pe zi. În lecții, evaluarea AI a codului: 3 pe zi cu cont gratuit, 15 pe zi cu abonament.
          </p>
        </form>
      )}
    </div>
  );
}
