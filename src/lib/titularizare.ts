import titularizareDate from "@/generated/titularizare.json";
import { pachetContinut } from "@/lib/fisiereContinut";
import { parseazaBlocuri, type Bloc } from "@/lib/markdownMini";
import { getModul, hrefModul } from "@/lib/curriculum";

const { citesteText, listeazaFisiere } = pachetContinut(titularizareDate);

/**
 * Lecțiile de pregătire pentru titularizare (Informatică și TIC), din
 * content/titularizare/*.md. Fiecare fișier are un frontmatter:
 *
 *   ---
 *   titlu: ...
 *   titlu_seo: ...            (opțional)
 *   slug: ...
 *   ordine: 1
 *   gratuit: da | nu
 *   capitol: C.5.A Limbajul Python
 *   descriere: ...
 *   module: IX/clasa-list-operatori-de-baza, X/clasa-set-operatori-si-metode
 *   ---
 *
 * Corpul folosește aceeași sintaxă ca lecțiile (```python rulabil, :::tip,
 * :::atentie, :::exemplu). `module` trimite la modulele de pe site care
 * tratează pe larg tema, afișate la finalul lecției.
 */

const DIR = "content/titularizare";

export type LectieTitularizare = {
  slug: string;
  titlu: string;
  titluSeo: string;
  ordine: number;
  gratuit: boolean;
  capitol: string;
  descriere: string;
  module: { titlu: string; href: string; clasa: string }[];
  blocuri: Bloc[];
};

function parseazaFrontmatter(raw: string): { meta: Record<string, string>; corp: string } {
  const normalizat = raw.replace(/\r\n/g, "\n");
  const m = normalizat.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, corp: normalizat };
  const meta: Record<string, string> = {};
  for (const linie of m[1].split("\n")) {
    const kv = linie.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].trim();
  }
  return { meta, corp: m[2] };
}

function rezolvaModule(lista: string | undefined): LectieTitularizare["module"] {
  if (!lista) return [];
  return lista
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((ref) => {
      const [clasa, slug] = ref.split("/");
      const modul = getModul(clasa, slug);
      if (!modul) throw new Error(`Titularizare: modul inexistent „${ref}”`);
      return { titlu: modul.titlu, href: hrefModul(modul), clasa };
    });
}

let cache: LectieTitularizare[] | null = null;

export async function getLectiiTitularizare(): Promise<LectieTitularizare[]> {
  if (cache) return cache;
  const fisiere = (await listeazaFisiere(DIR)).filter((f) => f.endsWith(".md"));
  const lectii: LectieTitularizare[] = [];
  for (const fisier of fisiere) {
    const { meta, corp } = parseazaFrontmatter(await citesteText(`${DIR}/${fisier}`));
    if (!meta.slug || !meta.titlu) continue;
    lectii.push({
      slug: meta.slug,
      titlu: meta.titlu,
      titluSeo: meta.titlu_seo || meta.titlu,
      ordine: Number(meta.ordine) || 999,
      gratuit: meta.gratuit === "da",
      capitol: meta.capitol || "",
      descriere: meta.descriere || "",
      module: rezolvaModule(meta.module),
      blocuri: parseazaBlocuri(corp.split("\n")),
    });
  }
  cache = lectii.sort((a, b) => a.ordine - b.ordine);
  return cache;
}

export async function getLectieTitularizare(slug: string): Promise<LectieTitularizare | undefined> {
  return (await getLectiiTitularizare()).find((l) => l.slug === slug);
}
