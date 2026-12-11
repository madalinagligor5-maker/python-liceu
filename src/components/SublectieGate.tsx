"use client";

import { useEffect, useState } from "react";
import ExercitiiInteractive from "@/components/ExercitiiInteractive";
import QuizSublectie from "@/components/QuizSublectie";
import type { Exercitiu } from "@/lib/exercitii-tipuri";
import type { IntrebareQuiz } from "@/lib/quizSublectii";

import { CHEIE_EXERCITII as KEY, citesteExercitiiRezolvate as citesteRezolvate, EVENIMENT_PROGRES } from "@/lib/progresLocal";
import { salveazaExercitiuInCont, sincronizeazaExercitiiCuContul } from "@/lib/sincronizareExercitii";

/**
 * Gestionează „gate-ul" de parcurgere:
 *  - exercițiile se deblochează doar după ce elevul a derulat articolul până la capăt (scroll 100%);
 *  - quiz-ul se deblochează doar după ce a rezolvat exercițiile necesare (de obicei cele de pe
 *    1.X.4 și 1.X.5, pentru că quiz-ul e pe 1.X.6). Starea persistă între pagini prin localStorage.
 * Totul e client-side (nu blochează XP-ul server-side dacă cineva forțează), dar pentru un elev
 * obișnuit fluxul e clar: citește → exersează → verifică.
 */
export default function SublectieGate({
  exercitii,
  intrebari,
  clasa,
  sublectieCod,
  autentificat,
  exercitiiNecesare = [],
}: {
  exercitii: Exercitiu[];
  intrebari: IntrebareQuiz[];
  clasa: string;
  sublectieCod: string;
  autentificat: boolean;
  /** Coduri de exerciții (ex. "1.1.4", "1.1.5") ce trebuie rezolvate înainte de quiz. */
  exercitiiNecesare?: string[];
}) {
  const [aCitit, setACitit] = useState(false);
  const [rezolvate, setRezolvate] = useState<Set<string>>(new Set());

  // La mount, citește progresul salvat. Randat identic (Set gol) pe server si
  // client la primul pass, actualizat dupa mount ca sa nu apara mismatch.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRezolvate(citesteRezolvate());
    const actualizeaza = () => setRezolvate(citesteRezolvate());
    window.addEventListener(EVENIMENT_PROGRES, actualizeaza);
    // Pentru conturi: aduce exercițiile rezolvate pe alte dispozitive și
    // urcă în cont pe cele rezolvate doar în acest browser.
    if (autentificat) sincronizeazaExercitiiCuContul();
    return () => window.removeEventListener(EVENIMENT_PROGRES, actualizeaza);
  }, [autentificat]);

  useEffect(() => {
    const el = document.getElementById("lectie-articol");
    // Pas fără text de citit (doar exerciții): nimic de parcurs înainte.
    if (!el) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setACitit(true);
      return;
    }
    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const vizibil = rect.bottom <= window.innerHeight + 4;
      if (vizibil) setACitit(true);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const marcheazaRezolvat = (id: string) => {
    if (autentificat) salveazaExercitiuInCont(id);
    setRezolvate((s) => {
      const nou = new Set(s).add(id);
      try {
        window.localStorage.setItem(KEY, JSON.stringify([...nou]));
        window.dispatchEvent(new Event(EVENIMENT_PROGRES));
      } catch {
        // localStorage poate fi indisponibil (mod privat) — ignorăm.
      }
      return nou;
    });
  };

  // Dacă pagina are exerciții proprii, gate-ul ține cont de ele.
  // Dacă e o pagină de quiz (fără exerciții pe ea), ține cont de exercitiiNecesare.
  const conditieRezolvate =
    exercitii.length > 0
      ? exercitii.every((e) => rezolvate.has(e.id))
      : exercitiiNecesare.every((c) => rezolvate.has(c));

  const toateRezolvate = conditieRezolvate;

  return (
    <>
      <ExercitiiInteractive
        exercitii={exercitii}
        deblocat={aCitit}
        onRezolvat={marcheazaRezolvat}
      />

      {intrebari.length > 0 && (
        <div className="mt-6">
          <QuizSublectie
            intrebari={intrebari}
            clasa={clasa}
            sublectieCod={sublectieCod}
            autentificat={autentificat}
            deblocat={toateRezolvate}
          />
        </div>
      )}
    </>
  );
}
