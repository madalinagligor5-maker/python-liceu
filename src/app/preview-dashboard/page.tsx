import Dashboard from "@/components/Dashboard";
import type { ProgresUtilizator } from "@/lib/progres";
import { getCapitol, TOATE_CLASELE } from "@/lib/curriculum";

export const metadata = {
  title: "Previzualizare dashboard",
  robots: { index: false, follow: false },
};

/**
 * Pagină de previzualizare pentru dashboard, cu date fictive.
 * Există ca să se poată verifica interfața fără cont și fără Supabase
 * configurat. Nu citește și nu scrie nimic în baza de date.
 */
export default async function PreviewDashboard({
  searchParams,
}: {
  searchParams: Promise<{ clasa?: string | string[] }>;
}) {
  const params = await searchParams;
  const cerut = Array.isArray(params?.clasa) ? params.clasa[0] : params?.clasa;
  const clasa = cerut && (TOATE_CLASELE as readonly string[]).includes(cerut) ? cerut : "IX";

  // Pașii cu verificare din primul modul al clasei, plus doi din al doilea.
  const moduleClasa = getCapitol(clasa)?.module ?? [];
  const verificati = (i: number) =>
    (moduleClasa[i]?.sublectii ?? [])
      .filter((s) => ["prezice", "ghidat", "independent", "verificare"].includes(s.tip))
      .map((s) => `sub-${s.cod}`);
  const finalizate = [...verificati(0), ...verificati(1).slice(0, 2)];

  const progresDemo: ProgresUtilizator = {
    lectiiFinalizate: finalizate,
    xpTotal: 340,
    streakZile: 3,
    ultimaActivitate: new Date().toISOString().slice(0, 10),
    clasa,
    insigne: ["prima-lectie", "serie-3-zile"],
  };

  return (
    <>
      <p className="bg-warning/15 px-4 py-2 text-center text-xs font-semibold text-foreground">
        Previzualizare cu date fictive — nu reflectă progresul unui cont real.
      </p>
      <Dashboard prenume="Madalina" progres={progresDemo} clasaSelectata={clasa} />
    </>
  );
}
