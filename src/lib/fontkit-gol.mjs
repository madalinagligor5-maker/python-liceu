// Înlocuiește biblioteca `fontkit` în build (vezi next.config.ts).
// pdfkit o folosește doar pentru fonturi personalizate (TTF/OTF); PDF-urile
// site-ului folosesc numai fonturile standard (Helvetica), iar fontkit
// ocupa ~120 KB comprimat din Worker-ul Cloudflare (limita e 3 MB).
export function create() {
  throw new Error(
    "Fonturile personalizate nu sunt disponibile în PDF-uri: folosește un font standard (ex. Helvetica)."
  );
}
export default { create };
