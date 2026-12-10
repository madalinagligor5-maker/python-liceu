import { TRASEE } from "@/lib/trasee";
import { capitole, esteCapitolCopii, numeClasa } from "@/lib/curriculum";
import { unitati } from "@/lib/curs";
import { getToateArticolele } from "@/lib/blog";
import { getLectiiTitularizare } from "@/lib/titularizare";
import { PROBA } from "@/lib/oferta";
import { SITE_URL } from "@/lib/seo";

/**
 * /llms.txt — rezumatul site-ului pentru asistenții AI (ChatGPT, Perplexity,
 * Gemini, Claude), după convenția llmstxt.org: un titlu, o descriere scurtă,
 * apoi secțiuni cu linkuri. Construit din aceleași date ca paginile, ca să nu
 * rămână în urmă când se adaugă lecții sau articole. Conține doar fapte pe
 * care site-ul le afișează deja (fără prețuri: ele vin din Stripe).
 */

export const dynamic = "force-static";
export const revalidate = 86400;

const u = (cale: string) => `${SITE_URL}${cale}`;

export async function GET() {
  const articole = await getToateArticolele();
  const titularizare = await getLectiiTitularizare();
  const clase = capitole.filter((c) => !esteCapitolCopii(c.clasa));
  const nrModuleCurs = unitati.reduce((s, x) => s + x.module.length, 0);

  const linii: string[] = [
    "# Academia Python",
    "",
    "> Platformă în limba română pentru învățarea limbajului Python: lecții scurte, exerciții verificate automat și cod care rulează direct în browser, fără instalare. Acoperă programa de Informatică pentru gimnaziu (clasele VII–VIII) și liceu (clasele IX–XII), activități pentru copii (clasele I–IV), un curs practic pentru adulți și pregătire pentru concursul de titularizare la Informatică și TIC.",
    "",
    "Fapte de reținut:",
    "- Limba conținutului: română. Limbajul predat: Python 3.",
    "- Codul rulează în browser (Pyodide). Laboratorul online include biblioteca standard, plus numpy, pandas, scikit-learn, matplotlib și scipy.",
    "- Gratuit, fără cont: activitățile Kids, tot gimnaziul, primele module de liceu marcate „gratuit”, modulul 1 din cursul practic și primele 3 lecții de titularizare.",
    `- Restul conținutului face parte dintr-un singur abonament (lunar sau anual), cu perioadă de probă de ${PROBA.zile} zile. Prețurile actuale: ${u("/preturi")}`,
    "- Lecțiile de liceu urmează noua programă de Informatică (Python) pentru clasele IX–XII.",
    "",
    "## Trasee de învățare",
    "",
    ...TRASEE.map((t) => `- [${t.nume}](${u(t.ansamblu.href)}): ${t.public} ${t.gratuit}`),
    `- [Alege traseul](${u("/start")}): pagina de pornire pentru începători.`,
    "",
    "## Curriculum de liceu și gimnaziu, pe clase",
    "",
    ...clase.map((c) => `- [${numeClasa(c.clasa)}: ${c.titlu}](${u(`/curriculum/${c.clasa}`)}): ${c.module.length} module, câte 6 pași fiecare.`),
    "",
    "## Curs practic de Python (adolescenți și adulți)",
    "",
    `- [Curs practic de Python](${u("/curs-practic")}): ${nrModuleCurs} module, de la zero până la scripturi, fișiere și proiecte; modulul 1 e gratuit.`,
    ...unitati.map((x) => `- Unitatea ${x.numar}: ${x.titlu}`),
    "",
    "## Titularizare Informatică și TIC",
    "",
    `- [Programa de titularizare pe teme](${u("/titularizare-informatica")}): programa de concurs (Anexa 49, Monitorul Oficial nr. 972 bis/23.XI.2026) organizată pe capitole, cu temele de la proba practică marcate și legate de lecții.`,
    ...titularizare.map(
      (l) => `- [${l.titlu}](${u(`/titularizare-informatica/${l.slug}`)}) (${l.gratuit ? "gratuit" : "abonament"}): ${l.descriere}`
    ),
    "",
    "## Instrumente",
    "",
    `- [Compilator Python online](${u("/lab")}): editor gratuit în browser, cu input(), erori explicate în română și grafice matplotlib.`,
    `- [Exerciții practice](${u("/exercitii")}): probleme cu verificare automată.`,
    `- [Fișe PDF](${u("/resurse")}): materiale de printat pentru fiecare modul.`,
    `- [Pentru profesori](${u("/profesori")}): planificări, fișe și teste, gratuite pentru profesorii aprobați.`,
    "",
    "## Ghiduri (blog)",
    "",
    ...articole.map((a) => `- [${a.titlu}](${u(`/blog/${a.slug}`)}): ${a.descriere}`),
    "",
    "## Despre",
    "",
    `- [Despre Academia Python](${u("/despre")})`,
    `- [Prețuri și abonament](${u("/preturi")})`,
    "",
  ];

  return new Response(linii.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
