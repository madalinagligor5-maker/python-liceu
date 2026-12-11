"use client";

import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import IconXp from "@/components/icons/IconXp";
import AnimatedNumber from "@/components/AnimatedNumber";

export default function CelebrareModul({
  xp = 20,
  titlu = "Modul terminat",
  eticheta = "XP câștigat",
  icon: Icon = IconXp,
  peInchidere,
}: {
  xp?: number;
  titlu?: string;
  eticheta?: string;
  icon?: ComponentType<{ className?: string }>;
  peInchidere?: () => void;
}) {
  const [vizibil, setVizibil] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVizibil(false);
      if (peInchidere) peInchidere();
    }, 2800);
    return () => clearTimeout(timer);
  }, [peInchidere]);

  if (!vizibil) return null;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => {
        setVizibil(false);
        if (peInchidere) peInchidere();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
          e.preventDefault();
          setVizibil(false);
          if (peInchidere) peInchidere();
        }
      }}
      className="fixed bottom-6 right-6 z-[99999] cursor-pointer animate-fadeIn"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 rounded-xl bg-[#172033] px-4 py-3 text-white shadow-depth-lg">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFD43B] text-[#172033]">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-bold">{titlu}</p>
          <p className="text-xs text-white/70">
            +<AnimatedNumber valoare={xp} deLaZero durataMs={900} /> {eticheta}
          </p>
        </div>
      </div>
    </div>
  );
}
