"use client";

import { useEffect, useState } from "react";

/** Antetul: transparent peste primul ecran, opac (cu linie jos) după derulare. */
export default function HeaderShell({ children }: { children: React.ReactNode }) {
  const [derulat, setDerulat] = useState(false);
  useEffect(() => {
    const verifica = () => setDerulat(window.scrollY > 8);
    verifica();
    window.addEventListener("scroll", verifica, { passive: true });
    return () => window.removeEventListener("scroll", verifica);
  }, []);
  return (
    <header
      data-derulat={derulat || undefined}
      className="sticky top-0 z-50 border-b border-transparent text-[#172033] transition-[background-color,border-color,box-shadow] duration-200 data-[derulat]:border-black/[0.07] data-[derulat]:bg-[#FAF7F0]/95 data-[derulat]:shadow-[0_1px_12px_rgba(23,32,51,0.06)] data-[derulat]:backdrop-blur-md"
    >
      {children}
    </header>
  );
}
