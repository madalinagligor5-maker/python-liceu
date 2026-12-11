"use client";

import { useRef, useState } from "react";
import { Play, Square, RotateCcw, Check } from "lucide-react";
import { esteInterpretorIncarcat, explicaEroarea, ruleazaPython, type EroarePython } from "@/lib/pythonRunner";

// Exemple scurte, pentru cineva care n-a scris niciodată cod: fiecare arată
// o singură idee și produce imediat un rezultat vizibil.
const EXEMPLE = [
  {
    titlu: "Primul program",
    cod: `print("Salut! Acesta este primul meu program.")`,
  },
  {
    titlu: "Un calcul",
    cod: `nota1 = 8\nnota2 = 10\nmedia = (nota1 + nota2) / 2\nprint("Media este", media)`,
  },
  {
    titlu: "O repetare",
    cod: `for i in range(1, 4):\n    print("Pasul", i)`,
  },
];

type Stare = "inactiv" | "incarcare" | "rulare";

export default function HeroCodeRunner() {
  const [cod, setCod] = useState(EXEMPLE[0].cod);
  const [stare, setStare] = useState<Stare>("inactiv");
  const [output, setOutput] = useState<string | null>(null);
  const [eroare, setEroare] = useState<EroarePython | null>(null);
  const [mesaj, setMesaj] = useState<string | null>(null);
  const opresteRef = useRef<(() => void) | null>(null);
  const [aRulatOdata, setARulatOdata] = useState(false);
  const [reusit, setReusit] = useState(false);

  /** Afișează rezultatul treptat (ca într-un terminal); instant cu „reduce motion”. */
  const scrieTreptat = (text: string) => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOutput(text);
      return;
    }
    const pas = Math.max(1, Math.ceil(text.length / 30));
    let i = 0;
    const tic = () => {
      i = Math.min(text.length, i + pas);
      setOutput(text.slice(0, i));
      if (i < text.length) window.setTimeout(tic, 16);
    };
    tic();
  };

  const executaCod = async () => {
    setEroare(null);
    setMesaj(null);
    setOutput(null);
    setReusit(false);
    setARulatOdata(true);
    setStare(esteInterpretorIncarcat() ? "rulare" : "incarcare");

    let text = "";
    const { rezultat, opreste } = ruleazaPython(cod, {
      onStart: () => setStare("rulare"),
      onStdout: (s) => {
        text += s;
      },
      onStderr: (s) => {
        text += s;
      },
    });
    opresteRef.current = opreste;
    const r = await rezultat;
    opresteRef.current = null;
    setStare("inactiv");

    if (r.status === "ok") {
      if (!text) setOutput("Programul a rulat, dar nu a afișat nimic. Adaugă un print().");
      else {
        scrieTreptat(text.replace(/\n$/, ""));
        setReusit(true);
      }
    } else if (r.status === "eroare-python") {
      setEroare(r.eroare);
    } else if (r.status === "timeout") {
      setMesaj("Execuția a fost oprită după 8 secunde — probabil o buclă care nu se termină.");
    } else if (r.status === "oprit") {
      setMesaj("Execuția a fost oprită.");
    } else {
      setMesaj("Interpretorul Python nu a putut fi încărcat. Verifică conexiunea și încearcă din nou.");
    }
  };

  const alegeExemplu = (c: string) => {
    setCod(c);
    setReusit(false);
    setOutput(null);
    setEroare(null);
    setMesaj(null);
  };

  const ruleaza = stare !== "inactiv";

  return (
    <div className="overflow-hidden rounded-2xl bg-[#172033] font-mono text-white ring-1 ring-black/10">
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-4 py-3 text-xs">
        <span className="mr-1 font-sans text-[12px] font-bold text-white/70">Încearcă:</span>
        {EXEMPLE.map((ex) => (
          <button
            key={ex.titlu}
            type="button"
            onClick={() => alegeExemplu(ex.cod)}
            aria-pressed={cod === ex.cod}
            className={`min-h-10 rounded-full px-3.5 py-1.5 font-sans text-[13px] font-semibold transition-colors duration-150 sm:min-h-0 sm:py-1 ${
              cod === ex.cod ? "bg-white text-[#172033]" : "bg-white/10 text-white/80 hover:bg-white/20"
            }`}
          >
            {ex.titlu}
          </button>
        ))}
        <button
          type="button"
          onClick={() => alegeExemplu(EXEMPLE[0].cod)}
          className="ml-auto inline-flex min-h-10 items-center gap-1 rounded-full px-2 py-1 font-sans text-[13px] text-white/60 transition-colors hover:text-white sm:min-h-0"
        >
          <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
          Resetează
        </button>
      </div>

      <div className="px-4 pb-2 pt-4">
        <label htmlFor="hero-cod" className="mb-2 block font-sans text-[12px] font-semibold text-white/50">
          main.py — poți modifica orice
        </label>
        <textarea
          id="hero-cod"
          value={cod}
          onChange={(e) => setCod(e.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="soft"
          rows={5}
          className="w-full resize-none rounded bg-transparent font-mono text-[15px] leading-relaxed text-[#FFE27A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD43B]"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 px-4 pb-4">
        <button
          type="button"
          onClick={executaCod}
          disabled={ruleaza}
          className={`inline-flex items-center gap-2 rounded-xl bg-[#FFD43B] px-5 py-3 font-sans text-sm font-extrabold text-[#172033] transition-[background-color,transform] duration-150 hover:bg-[#FFE27A] active:scale-[0.97] disabled:opacity-70 ${
            aRulatOdata ? "" : "puls-rulare"
          }`}
        >
          <Play aria-hidden="true" className="h-4 w-4 fill-current" />
          {stare === "incarcare" ? "Se încarcă Python…" : stare === "rulare" ? "Se execută…" : "Rulează codul"}
        </button>
        {ruleaza && (
          <button
            type="button"
            onClick={() => opresteRef.current?.()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 px-3 py-2.5 font-sans text-xs font-bold text-white/85 hover:bg-white/10"
          >
            <Square aria-hidden="true" className="h-3.5 w-3.5" />
            Oprește
          </button>
        )}
        {!aRulatOdata && <span className="font-sans text-[13px] text-white/60">Rulează în browser, fără instalare</span>}
      </div>

      <div aria-live="polite">
        {(eroare || mesaj) && (
          <div className="border-t border-white/10 bg-[#2a1720] p-4 font-sans text-sm text-red-100">
            {eroare ? (
              <>
                <pre className="mb-2 overflow-x-auto font-mono text-xs text-red-300">{eroare.traceback}</pre>
                <p>{explicaEroarea(eroare)}</p>
              </>
            ) : (
              <p>{mesaj}</p>
            )}
          </div>
        )}

        {output !== null && (
          <div className="border-t border-white/10 bg-black/25 p-4">
            <div className="mb-1 select-none font-sans text-[11px] font-bold uppercase tracking-widest text-white/45">
              Rezultat
            </div>
            <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-[#9BE5C3]">{output}</pre>
            {reusit && (
              <p className="mt-3 inline-flex items-center gap-1.5 font-sans text-sm font-bold text-[#FFD43B]">
                <Check aria-hidden="true" className="h-4 w-4" />
                Ai rulat primul tău program Python.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
