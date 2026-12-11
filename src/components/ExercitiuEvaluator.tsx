"use client";

import { useRef, useState } from "react";
import { explicaEroarea, ruleazaPython } from "@/lib/pythonRunner";
import { comparaOutput } from "@/lib/verificareOutput";
import { evalueazaCodCuAI, type FeedbackAI } from "@/app/actions/ai-evaluation";
import { Bot, Bug, Laptop } from "lucide-react";

type ExercitiuModel = {
  id: number;
  titlu: string;
  enunt: string;
  template: string;
  expectedOutput: string;
};

type DebugStep = {
  line: number;
  locals: Record<string, string>;
  error?: string;
};

/** Stare inițială (șabloane goale) derivată din lista de exerciții primită. */
function initDinExercitii(exercitii: ExercitiuModel[]) {
  const coduri: Record<number, string> = {};
  const outputs: Record<number, string> = {};
  const erori: Record<number, string> = {};
  const verdicte: Record<number, "ok" | "gresit" | null> = {};
  const feedbacksAI: Record<number, FeedbackAI | null> = {};
  exercitii.forEach((ex, idx) => {
    coduri[idx] = ex.template;
    outputs[idx] = "";
    erori[idx] = "";
    verdicte[idx] = null;
    feedbacksAI[idx] = null;
  });
  return { coduri, outputs, erori, verdicte, feedbacksAI };
}

type Props = {
  exercitii: ExercitiuModel[];
};

import type { PyodideApi } from "@/types/pyodide";

let pyodidePromise: Promise<void> | null = null;

async function incarcaPyodide(): Promise<PyodideApi> {
  if (typeof window === "undefined") {
    throw new Error("Rularea locală nu este disponibilă pe server.");
  }
  if (window.__pyodideInstance) {
    return window.__pyodideInstance;
  }

  if (!pyodidePromise) {
    pyodidePromise = new Promise<void>((res, rej) => {
      const dejaIncarcat = document.querySelector("script[data-pyodide]");
      if (dejaIncarcat && window.loadPyodide) {
        res();
        return;
      }

      const s = (dejaIncarcat as HTMLScriptElement) ?? document.createElement("script");
      if (!dejaIncarcat) {
        s.src = "/pyodide/pyodide.js";
        s.setAttribute("data-pyodide", "1");
        document.body.appendChild(s);
      }

      const originalOnload = s.onload;
      s.onload = (e) => {
        originalOnload?.call(s, e);
        res();
      };

      const originalOnerror = s.onerror;
      s.onerror = (e) => {
        originalOnerror?.call(s, e);
        rej(new Error("Nu s-a putut încărca interpretorul Python."));
      };
    });
  }

  await pyodidePromise;

  if (!window.loadPyodide) {
    throw new Error("Interpretorul Python nu a putut fi inițializat.");
  }

  const existenta = (window as unknown as { pyodide?: PyodideApi }).pyodide;
  const py = existenta ?? (await window.loadPyodide({ indexURL: "/pyodide/" }));
  if (typeof window !== "undefined") window.__pyodideInstance = py;
  return py;
}

export default function ExercitiuEvaluator({ exercitii }: Props) {
  const [curentIdx, setCurentIdx] = useState(0);

  // Stocăm codul, outputs, erorile și verdictele pentru fiecare dintre cele 6 exerciții.
  // Inițializare lene din șabloane; dacă `exercitii` se schimbă (ex: navigare
  // client-side între module fără remount), resetăm totul în timpul render-ului
  // (pattern documentat React pentru "adjusting state when a prop changes"),
  // nu într-un efect, ca să nu existe un pas intermediar cu stare veche.
  const [prevExercitii, setPrevExercitii] = useState(exercitii);
  const [coduri, setCoduri] = useState<Record<number, string>>(() => initDinExercitii(exercitii).coduri);
  const [outputs, setOutputs] = useState<Record<number, string>>(() => initDinExercitii(exercitii).outputs);
  const [erori, setErori] = useState<Record<number, string>>(() => initDinExercitii(exercitii).erori);
  const [verdicte, setVerdicte] = useState<Record<number, "ok" | "gresit" | null>>(() => initDinExercitii(exercitii).verdicte);
  const [feedbacksAI, setFeedbacksAI] = useState<Record<number, FeedbackAI | null>>(() => initDinExercitii(exercitii).feedbacksAI);

  const [ruleaza, setRuleaza] = useState(false);
  const opresteRef = useRef<(() => void) | null>(null);
  const [evaluarePending, setEvaluarePending] = useState(false);
  const [folosestePy, setFolosestePy] = useState(true);

  const [debugSteps, setDebugSteps] = useState<DebugStep[]>([]);
  const [currentDebugStep, setCurrentDebugStep] = useState<number>(-1);
  const [debugMode, setDebugMode] = useState<boolean>(false);

  if (exercitii !== prevExercitii) {
    setPrevExercitii(exercitii);
    const init = initDinExercitii(exercitii);
    setCoduri(init.coduri);
    setOutputs(init.outputs);
    setErori(init.erori);
    setVerdicte(init.verdicte);
    setFeedbacksAI(init.feedbacksAI);
  }

  const exercitiuCurent = exercitii[curentIdx];
  if (!exercitiuCurent) return null;

  const codCurent = coduri[curentIdx] ?? "";
  const outputCurent = outputs[curentIdx] ?? "";
  const eroareCurenta = erori[curentIdx] ?? "";
  const verdictCurent = verdicte[curentIdx] ?? null;
  const feedbackAICurent = feedbacksAI[curentIdx] ?? null;

  const handleUpdateCod = (valoare: string) => {
    setCoduri((prev) => ({ ...prev, [curentIdx]: valoare }));
  };

  const ruleazaCod = async () => {
    setRuleaza(true);
    setErori((prev) => ({ ...prev, [curentIdx]: "" }));
    setVerdicte((prev) => ({ ...prev, [curentIdx]: null }));
    setOutputs((prev) => ({ ...prev, [curentIdx]: "" }));

    // Rulare într-un Web Worker: o buclă infinită nu mai îngheață pagina,
    // iar limita de timp chiar oprește execuția (pe firul principal,
    // setTimeout-ul de protecție nu apuca să ruleze).
    const idx = curentIdx;
    let capturat = "";
    const { rezultat, opreste } = ruleazaPython(codCurent, {
      limitaMs: 4000,
      onStdout: (s) => {
        capturat += s;
        setOutputs((prev) => ({ ...prev, [idx]: capturat }));
      },
      onStderr: (s) => {
        setErori((prev) => ({ ...prev, [idx]: (prev[idx] ?? "") + s }));
      },
    });
    opresteRef.current = opreste;
    const r = await rezultat;
    opresteRef.current = null;

    if (r.status === "ok") {
      setFolosestePy(true);
      const potriveste = comparaOutput(capturat, exercitiuCurent.expectedOutput);
      setVerdicte((prev) => ({ ...prev, [idx]: potriveste ? "ok" : "gresit" }));
    } else if (r.status === "eroare-python") {
      setErori((prev) => ({
        ...prev,
        [idx]: `${r.eroare.traceback}\n\n${explicaEroarea(r.eroare)}`,
      }));
    } else if (r.status === "timeout") {
      setErori((prev) => ({
        ...prev,
        [idx]: "Timpul de execuție a fost depășit (4s). Verifică dacă nu ai o buclă infinită (ex: while fără incrementare)!",
      }));
    } else if (r.status === "oprit") {
      setErori((prev) => ({ ...prev, [idx]: "Execuția a fost oprită." }));
    } else {
      setErori((prev) => ({ ...prev, [idx]: "Interpretorul Python nu a putut fi încărcat. Verifică conexiunea și încearcă din nou." }));
      setFolosestePy(false);
    }
    setRuleaza(false);
  };

  const debugCod = async () => {
    setRuleaza(true);
    setErori((prev) => ({ ...prev, [curentIdx]: "" }));
    setVerdicte((prev) => ({ ...prev, [curentIdx]: null }));
    setOutputs((prev) => ({ ...prev, [curentIdx]: "" }));
    setDebugMode(false);
    setDebugSteps([]);
    setCurrentDebugStep(-1);

    try {
      const py = await incarcaPyodide();

      py.globals.set("___USER_CODE___", codCurent);

      const runScript = `
import sys
import json

steps = []
max_steps = 150

def trace_lines(frame, event, arg):
    if len(steps) >= max_steps:
        raise Exception("TIMEOUT_EXECUTION")
    if event == 'line':
        if frame.f_code.co_filename == '<string>':
            line_no = frame.f_lineno
            local_vars = {}
            for k, v in frame.f_locals.items():
                if k.startswith('__') or hasattr(v, '__call__'):
                    continue
                val_str = repr(v)
                if len(val_str) > 100:
                    val_str = val_str[:97] + "..."
                local_vars[k] = val_str
            steps.append({"line": line_no, "locals": local_vars})
    return trace_lines

sys.settrace(trace_lines)
try:
    exec(compile(___USER_CODE___, '<string>', 'exec'), {'__name__': '__main__'})
except Exception as e:
    tb = sys.exc_info()[2]
    while tb and tb.tb_next:
        tb = tb.tb_next
    line_err = tb.tb_lineno if tb else 1
    steps.append({"line": line_err, "locals": {}, "error": str(e)})
finally:
    sys.settrace(None)

json.dumps(steps)
`;

      const stepsJson = await py.runPythonAsync(runScript);
      const steps = JSON.parse(stepsJson);

      if (steps.length > 0) {
        setDebugSteps(steps);
        setCurrentDebugStep(0);
        setDebugMode(true);
      } else {
        setErori((prev) => ({ ...prev, [curentIdx]: "Nu s-au putut înregistra pași de execuție." }));
      }
    } catch (e) {
      console.error("DEBUG_ERR", e);
      if (e instanceof Error && e.message.includes("TIMEOUT_EXECUTION")) {
        setErori((prev) => ({
          ...prev,
          [curentIdx]: "Debugger-ul a fost oprit deoarece codul a efectuat prea mulți pași (bucle infinite sau recursive)."
        }));
      } else {
        const mesaj = e instanceof Error ? e.message : String(e);
        setErori((prev) => ({ ...prev, [curentIdx]: "Eroare la pornirea debuggerului: " + mesaj }));
      }
    } finally {
      setRuleaza(false);
    }
  };

  const solicitaEvaluareAI = async () => {
    setEvaluarePending(true);
    setFeedbacksAI((prev) => ({ ...prev, [curentIdx]: null }));
    
    try {
      const res = await evalueazaCodCuAI(
        exercitiuCurent.titlu,
        exercitiuCurent.enunt,
        codCurent,
        outputCurent || eroareCurenta
      );
      if (res.ok && res.feedback) {
        setFeedbacksAI((prev) => ({ ...prev, [curentIdx]: res.feedback ?? null }));
      } else {
        setErori((prev) => ({ 
          ...prev, 
          [curentIdx]: res.eroare || "Nu s-a putut obține feedback de la asistentul AI." 
        }));
      }
    } catch (e) {
      setErori((prev) => ({ 
        ...prev, 
        [curentIdx]: "A apărut o eroare la conexiunea cu serverul de evaluare AI." 
      }));
    } finally {
      setEvaluarePending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Selector rapid de exerciții sub formă de tab-uri orizontale compacte */}
      <div className="flex flex-wrap gap-2 border-b border-black/5 pb-4">
        {exercitii.map((ex, idx) => {
          const esteActiv = curentIdx === idx;
          const statusVerdict = verdicte[idx];
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                setCurentIdx(idx);
                setDebugMode(false);
                setDebugSteps([]);
                setCurrentDebugStep(-1);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                esteActiv
                  ? "bg-amber-400 text-slate-950 shadow-sm font-black"
                  : "border border-black/10 bg-white text-foreground/75 hover:bg-slate-50"
              }`}
            >
              <span>Exercițiul {ex.id}</span>
              {statusVerdict === "ok" && <span className="text-success-dark font-black">✓</span>}
              {statusVerdict === "gresit" && <span className="text-red-500 font-black">✗</span>}
            </button>
          );
        })}
      </div>

      {/* Detalii exercițiu activ: Enunț (Fără elemente teoretice) */}
      <div className="rounded-2xl bg-white border border-black/5 p-5 shadow-inner-sm">
        <span className="text-[10px] font-bold text-brand uppercase tracking-wider block">
          Cerință Exercițiul {exercitiuCurent.id} — {exercitiuCurent.titlu}
        </span>
        <p className="mt-2 text-sm text-foreground/80 leading-relaxed font-semibold">
          {exercitiuCurent.enunt}
        </p>
        <div className="mt-3 text-[11px] text-muted font-medium bg-slate-50 p-2.5 rounded-lg border border-black/[0.03]">
          <strong>Valoare așteptată la consolă:</strong> <code className="bg-black/5 px-1 py-0.5 rounded font-mono text-foreground text-xs">{exercitiuCurent.expectedOutput}</code>
        </div>
      </div>

      {/* Editorul de Cod */}
      <div className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center gap-2">
          <Laptop aria-hidden="true" className="h-5 w-5 shrink-0 text-[#306998]" />
          <h4 className="text-sm font-bold text-foreground">Scrie rezolvarea ta în editor</h4>
        </div>

        <div className="relative rounded-xl border border-black/10 bg-[#1e1b3a] overflow-hidden">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
            <span className="ml-2 text-xs text-white/50">sandbox.py</span>
          </div>
          <textarea
            value={codCurent}
            onChange={(e) => handleUpdateCod(e.target.value)}
            spellCheck={false}
            className="block w-full resize-y bg-transparent p-3 font-mono text-sm leading-relaxed text-white outline-none min-h-[220px]"
          />
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 w-full">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={ruleazaCod}
              disabled={ruleaza}
              className="w-full sm:w-auto rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black py-3 px-6 transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer text-center text-sm shadow-xs"
            >
              {ruleaza ? "Se rulează…" : "▶ Rulează codul"}
            </button>
            {ruleaza && (
              <button
                type="button"
                onClick={() => opresteRef.current?.()}
                className="w-full sm:w-auto rounded-xl border border-red-300 bg-white py-3 px-6 text-sm font-bold text-red-700 hover:bg-red-50"
              >
                ■ Oprește
              </button>
            )}
            <button
              type="button"
              onClick={debugCod}
              disabled={ruleaza}
              className="w-full sm:w-auto rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-semibold py-3 px-6 transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer text-center text-sm"
            >
              <Bug aria-hidden="true" className="mr-1.5 inline h-4 w-4 align-[-3px]" />Depanează pas cu pas
            </button>
            <button
              type="button"
              onClick={solicitaEvaluareAI}
              disabled={evaluarePending}
              className="w-full sm:w-auto rounded-xl text-slate-800 border-2 border-amber-400 bg-amber-50/50 hover:bg-amber-100 py-3 px-6 text-sm font-bold text-center transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <Bot aria-hidden="true" className="mr-1.5 inline h-4 w-4 align-[-3px]" />{evaluarePending ? "Analiză AI…" : "Cere evaluare și îndrumare AI"}
            </button>
          </div>

          <div>
            {verdictCurent === "ok" && (
              <span className="text-sm font-bold text-success flex items-center gap-1">
                ✓ Rezultatul testului: CORECT!
              </span>
            )}
            {verdictCurent === "gresit" && (
              <span className="text-sm font-bold text-red-600 flex items-center gap-1">
                ✗ Rezultatul testului: DIFERIT de cel așteptat.
              </span>
            )}
          </div>
        </div>

      {debugMode && debugSteps.length > 0 && (
        <div className="mt-4 rounded-2xl border border-indigo-200 bg-indigo-50/30 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h5 className="text-sm font-bold text-indigo-900 flex items-center gap-1.5">
              <Bug aria-hidden="true" className="h-4 w-4" /> Vizualizator pas cu pas (Debugger)
            </h5>
            <button
              onClick={() => { setDebugMode(false); setDebugSteps([]); }}
              className="text-xs text-indigo-600 hover:text-indigo-800 underline font-medium cursor-pointer"
            >
              Închide vizualizator
            </button>
          </div>
          
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              disabled={currentDebugStep <= 0}
              onClick={() => setCurrentDebugStep(prev => prev - 1)}
              className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 px-3 text-xs disabled:opacity-40 transition cursor-pointer"
            >
              ◀ Înapoi
            </button>
            <span className="text-xs font-semibold text-slate-700">
              Pasul {currentDebugStep + 1} din {debugSteps.length}
            </span>
            <button
              type="button"
              disabled={currentDebugStep >= debugSteps.length - 1}
              onClick={() => setCurrentDebugStep(prev => prev + 1)}
              className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 px-3 text-xs disabled:opacity-40 transition cursor-pointer"
            >
              Înainte ▶
            </button>
          </div>

          <div className="mt-3 text-xs font-mono bg-slate-900 text-slate-100 p-2.5 rounded-lg border border-slate-800">
            <span className="text-amber-400 font-bold mr-2">Linia {debugSteps[currentDebugStep]?.line}:</span>
            <span>{codCurent.split("\n")[debugSteps[currentDebugStep]?.line - 1] || "..."}</span>
          </div>

          <div className="mt-3 rounded-xl border border-indigo-100 bg-white p-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Variabile active la pasul {currentDebugStep + 1}:
            </span>
            {Object.keys(debugSteps[currentDebugStep]?.locals || {}).length === 0 ? (
              <p className="mt-1.5 text-xs text-slate-400 italic">Nicio variabilă definită încă la această linie.</p>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {Object.entries(debugSteps[currentDebugStep].locals).map(([name, val]) => (
                  <div key={name} className="flex items-center gap-2 rounded bg-slate-50 border border-slate-100 p-1.5 font-mono text-xs text-slate-700">
                    <span className="font-bold text-brand">{name}</span>
                    <span className="text-slate-400">=</span>
                    <span className="text-slate-800">{val}</span>
                  </div>
                ))}
              </div>
            )}
            
            {debugSteps[currentDebugStep]?.error && (
              <div className="mt-2 rounded-lg bg-red-50 border border-red-100 p-2 text-xs text-red-600 font-sans">
                <strong>Eroare la acest pas:</strong> {debugSteps[currentDebugStep].error}
              </div>
            )}
          </div>
        </div>
      )}

        {(outputCurent || eroareCurenta) && (
          <div className="mt-3">
            <p className="text-xs font-semibold text-foreground/65 mb-1">Consolă / Output:</p>
            <pre className="max-h-48 overflow-auto rounded-lg bg-black/90 p-3 font-mono text-xs leading-relaxed text-green-300">
              {outputCurent}
              {eroareCurenta && <span className="text-red-400">{eroareCurenta}</span>}
            </pre>
          </div>
        )}

        {!folosestePy && (
          <p className="mt-2 text-xs text-amber-600">
            Codul rulează local în browser folosind Pyodide. Dacă întâmpini probleme de rețea, reîncărcați pagina.
          </p>
        )}
      </div>

      {/* Caseta de Evaluare & Îndrumare AI */}
      {feedbackAICurent && (
        <div className="rounded-3xl border border-brand/20 bg-brand-light/40 p-6 shadow-sm flex flex-col md:flex-row items-start gap-5">
          <div className="rounded-2xl bg-white p-2 border border-brand-border shrink-0 mx-auto md:mx-0">
            <Bot aria-hidden="true" className="h-10 w-10 shrink-0 text-[#306998]" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/5 pb-2">
              <h4 className="font-extrabold text-foreground">Profesor Asistent AI</h4>
              <span className="rounded-full bg-brand/10 border border-brand/20 px-2.5 py-0.5 text-xs font-bold text-brand-dark">
                Calificativ: {feedbackAICurent.scor}
              </span>
            </div>

            <div className="mt-3 space-y-3">
              <div>
                <span className="text-xs font-bold text-success uppercase tracking-wider">Ce ai făcut bine:</span>
                <p className="mt-0.5 text-sm text-foreground/80 leading-relaxed">
                  {feedbackAICurent.analiza}
                </p>
              </div>

              <div>
                <span className="text-xs font-bold text-brand-dark uppercase tracking-wider">Îndrumare & Corecturi:</span>
                <p className="mt-0.5 text-sm text-foreground/80 leading-relaxed">
                  {feedbackAICurent.indrumare}
                </p>
              </div>

              {feedbackAICurent.indiciu_sintaxa && (
                <div className="mt-2 rounded-xl bg-black/90 p-3 font-mono text-xs text-green-300">
                  <span className="text-[10px] text-white/50 block mb-1"># Indiciu structură:</span>
                  {feedbackAICurent.indiciu_sintaxa}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
