"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getProfilElev, totalStele } from "@/lib/junior/progres";
import { Star } from "lucide-react";

export default function KidsHeaderRight() {
  const [nume, setNume] = useState<string | null>(null);
  const [stele, setStele] = useState(0);

  useEffect(() => {
    // Bootstrap client-only (localStorage) -- randat identic pe server si
    // client la primul pass, actualizat dupa mount ca sa nu apara mismatch.
    const p = getProfilElev();
    if (p) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNume(p.nume);
    }
    setStele(totalStele());
  }, []);

  return (
    <div className="flex items-center gap-2">
      {/* Contor Stele Kids */}
      <span
        className="flex items-center gap-1 rounded-full border border-black/10 px-3 py-1 text-xs font-bold text-[#172033]"
        title={`${stele} stele adunate`}
      >
        <Star aria-hidden="true" className="h-3.5 w-3.5 fill-[#FFD43B] text-[#C6780B]" />
        <span>{stele}</span>
      </span>

      {/* Nume copil / Profil */}
      {nume ? (
        <Link
          href="/kids/junior/harta"
          className="flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-1 text-xs font-bold text-[#172033] transition hover:border-[#306998]/50"
        >
          <span>{nume}</span>
        </Link>
      ) : (
        <Link
          href="/kids/junior"
          className="rounded-full bg-[#172033] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#2A3852]"
        >
          Intră în joc
        </Link>
      )}
    </div>
  );
}
