import { Bloc } from "@/lib/markdownMini";
import CodeBlock from "@/components/CodeBlock";
import { Lightbulb, Pin, TriangleAlert, type LucideIcon } from "lucide-react";

const CARD_CLASSE: Record<string, string> = {
  tip: "bloc-card bloc-card--tip",
  exemplu: "bloc-card bloc-card--exemplu",
  atentie: "bloc-card bloc-card--atentie",
};

const CARD_ICON: Record<string, LucideIcon> = {
  tip: Lightbulb,
  exemplu: Pin,
  atentie: TriangleAlert,
};

/**
 * Redă blocurile unei sublecții (paragrafe/liste ca HTML, cod ca componentă,
 * carduri de teorie). Pentru sublecțiile de tip „Verifică-ți înțelegerea",
 * nu redăm nimic aici — widget-ul QuizSublectie afișează totul interactiv.
 */
export default function BlocuriSublectie({
  blocuri,
  esteVerificare = false,
  esteExercitii = false,
  permiteRulare = true,
  codAscuns,
}: {
  blocuri: Bloc[];
  esteVerificare?: boolean;
  esteExercitii?: boolean;
  /** False la pasul „Citește și prezice". */
  permiteRulare?: boolean;
  /** Cod afișat deja în altă parte a paginii (ex. caseta de predicție): nu-l repetăm. */
  codAscuns?: string;
}) {
  const normal = (c: string) => c.replace(/\s+/g, " ").trim();
  if (esteVerificare || esteExercitii) return null;

  return (
    <div className="space-y-5">
      {blocuri
        .filter(
          (b) =>
            !(
              b.tip === "text" &&
              /a\)\s.*b\)\s.*c\)/.test(b.html)
            ) && !(codAscuns && b.tip === "code" && normal(b.code) === normal(codAscuns))
        )
        .map((b, i) => {
          if (b.tip === "code") {
            // Exemplele complete pot fi rulate; cele cu spații de completat (___) nu.
            // Nu și la „Citește și prezice" (ar da răspunsul înainte de predicție),
            // nici exemplele care cer date (input) sau module indisponibile în browser.
            const rulabil =
              permiteRulare &&
              b.lang === "python" &&
              b.code.trim().length > 0 &&
              !b.code.includes("___") &&
              !/\binput\s*\(/.test(b.code) &&
              !/^\s*(import|from)\s+(turtle|tkinter|pygame|requests)\b/m.test(b.code);
            const ETICHETE_LIMBAJ: Record<string, string> = { text: "rezultat", cpp: "C++", sql: "SQL" };
            const eticheta = ETICHETE_LIMBAJ[b.lang] ?? `${b.lang}.py`;
            return <CodeBlock key={i} code={b.code} label={eticheta} ruleaza={rulabil} />;
          }
          if (b.tip === "card") {
            return (
              <div key={i} className={CARD_CLASSE[b.variant]}>
                <div className="flex items-start gap-3">
                  {(() => {
                    const Iconita = CARD_ICON[b.variant];
                    return <Iconita aria-hidden="true" className="bloc-card--icon mt-0.5 h-5 w-5 shrink-0" />;
                  })()}
                  <div
                    className="bloc-card--corp"
                    dangerouslySetInnerHTML={{ __html: b.html }}
                  />
                </div>
              </div>
            );
          }
          if (b.tip === "text") {
            return (
              <div
                key={i}
                className="max-w-[72ch] text-[15.5px] lg:max-w-[86ch] lg:text-base leading-[1.75] text-foreground/90 [&_p+p]:mt-4"
                dangerouslySetInnerHTML={{ __html: b.html }}
              />
            );
          }
          return null;
        })}
    </div>
  );
}
