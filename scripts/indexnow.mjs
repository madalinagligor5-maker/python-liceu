// Anunță motoarele de căutare compatibile IndexNow (Bing, Yandex, Seznam…)
// despre paginile modificate. Bing alimentează și căutarea din ChatGPT și
// Copilot, deci o pagină nouă ajunge mai repede în răspunsurile lor.
//
//   node scripts/indexnow.mjs <sha-inainte> <sha-dupa>   paginile schimbate între cele două commit-uri
//   node scripts/indexnow.mjs --toate                    toate paginile din sitemap
//
// Se trimit doar adrese din sitemap-ul live (deci indexabile), după ce
// răspund cu 200: rulat imediat după push, așteaptă ca deploy-ul să ajungă live.
// Cheia e fișierul public/<cheie>.txt, servit la rădăcina site-ului.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";

const SITE = "https://www.academiapython.ro";
const HOST = new URL(SITE).host;
const CHEIE = readdirSync("public")
  .map((f) => f.match(/^([0-9a-f]{32})\.txt$/))
  .find(Boolean)?.[1];
const ASTEPTARE_MAXIMA_MS = 20 * 60 * 1000;

if (!CHEIE) throw new Error("Lipsește cheia IndexNow (public/<32 hex>.txt).");

const pauza = (ms) => new Promise((r) => setTimeout(r, ms));

function fisiereSchimbate(inainte, dupa) {
  const iesire = execFileSync("git", ["diff", "--name-only", "--diff-filter=AM", inainte, dupa], { encoding: "utf8" });
  return iesire.split("\n").filter(Boolean);
}

function slugDinFrontmatter(cale) {
  const m = readFileSync(cale, "utf8").match(/^slug:\s*(\S+)/m);
  return m?.[1];
}

/** Fișier modificat -> adresele paginilor generate din el. */
function adreseDinFisier(cale) {
  if (/^content\/blog\/[^/]+\.md$/.test(cale)) {
    const slug = slugDinFrontmatter(cale);
    return slug ? [`/blog/${slug}`, "/blog"] : [];
  }
  if (/^content\/titularizare\/[^/]+\.md$/.test(cale)) {
    const slug = slugDinFrontmatter(cale);
    return slug ? [`/titularizare-informatica/${slug}`, "/titularizare-informatica"] : [];
  }
  if (/^content\/curs-practic-u\d+\.md$/.test(cale) || cale === "content/structura_curs.json") return ["/curs-practic"];
  if (/^content\/lectii_/.test(cale) || cale === "content/structura_curriculum.json") return ["/curriculum"];
  if (cale === "src/lib/programaTitularizare.ts") return ["/titularizare-informatica"];
  const pagina = cale.match(/^src\/app\/(.*)page\.tsx$/);
  if (pagina && !/[[\]]/.test(pagina[1])) {
    const ruta = pagina[1].replace(/\([^)]*\)\//g, "").replace(/\/$/, "");
    return [`/${ruta}`];
  }
  return [];
}

async function adreseSitemap() {
  const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

async function asteaptaLive(adrese) {
  const termen = Date.now() + ASTEPTARE_MAXIMA_MS;
  let ramase = [...adrese, `${SITE}/${CHEIE}.txt`];
  while (ramase.length && Date.now() < termen) {
    const stari = await Promise.all(ramase.map((a) => fetch(a, { method: "HEAD" }).then((r) => r.status, () => 0)));
    ramase = ramase.filter((_, i) => stari[i] !== 200);
    if (ramase.length) await pauza(60_000);
  }
  return ramase;
}

const toate = process.argv[2] === "--toate";
if (process.env.INDEXNOW_SIMULARE) {
  // Doar afișează paginile deduse din fișierele schimbate, fără rețea.
  const [inainte, dupa] = process.argv.slice(2);
  console.log([...new Set(fisiereSchimbate(inainte, dupa).flatMap(adreseDinFisier))]);
  process.exit(0);
}
const sitemap = await adreseSitemap();
let adrese;
if (toate) {
  adrese = sitemap;
} else {
  const [inainte, dupa] = process.argv.slice(2);
  if (!inainte || !dupa || /^0+$/.test(inainte)) {
    console.log("Fără commit anterior de comparat; nimic de trimis.");
    process.exit(0);
  }
  const cai = [...new Set(fisiereSchimbate(inainte, dupa).flatMap(adreseDinFisier))].map((c) => (c === "/" ? SITE : SITE + c));
  // Doar paginile indexabile; o pagină nouă poate lipsi din sitemap-ul vechi, deci reîncercăm după deploy.
  adrese = cai;
}

if (!adrese.length) {
  console.log("Nicio pagină publică modificată.");
  process.exit(0);
}

const neajunse = await asteaptaLive(adrese);
const sitemapActual = new Set(await adreseSitemap());
const deTrimis = adrese.filter((a) => !neajunse.includes(a) && sitemapActual.has(a));
if (neajunse.length) console.log("Nu au ajuns live în timp util (sărite):", neajunse);
if (!deTrimis.length) {
  console.log("Nimic de trimis după filtrare.");
  process.exit(0);
}

const raspuns = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: CHEIE, keyLocation: `${SITE}/${CHEIE}.txt`, urlList: deTrimis.slice(0, 10000) }),
});
console.log(`IndexNow: ${raspuns.status} pentru ${deTrimis.length} adrese`);
deTrimis.forEach((a) => console.log(" ", a));
if (raspuns.status >= 400) process.exit(1);
