"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Afișează children (Header/Footer) pe toate rutele, exceptând vizualizarea
 * detaliată a fișelor PDF de resurse, care are propriul layout pe tot ecranul.
 * Panoul elevului (de la "/", când e autentificat) păstrează meniul de sus:
 * nu are alt meniu de navigare.
 */
export default function HeaderConditional({
  children,
}: {
  children: ReactNode;
  esteAutentificat?: boolean;
}) {
  const pathname = usePathname();

  // Ascunde pe vizualizarea detaliată a resursei PDF (ex: /resurse/IX/slug)
  const parti = pathname.split("/").filter(Boolean);
  if (parti[0] === "resurse" && parti.length === 3) {
    return null;
  }
  
  return <>{children}</>;
}
