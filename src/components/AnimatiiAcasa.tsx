"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

/**
 * Animațiile paginii principale (GSAP):
 *  - pe toate ecranele: apariția discretă a secțiunilor ([data-reveal]) și
 *    cifrele care urcă de la 0 ([data-numar]);
 *  - doar pe desktop cu mouse: derulare lină (ScrollSmoother, pe #smooth-wrapper
 *    din layout) și pașii lecției cu captura fixată, care se schimbă la fiecare pas.
 * Cu „reduce motion” nu rulează nimic: conținutul e vizibil din HTML, fără JS.
 */
export default function AnimatiiAcasa() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

    const mm = gsap.matchMedia();
    const html = document.documentElement;

    mm.add("(min-width: 1024px) and (pointer: fine)", () => {
      const antet = document.querySelector("header");
      html.style.setProperty("--inaltime-antet", `${antet?.offsetHeight ?? 0}px`);
      html.classList.add("cu-smoother");
      const smoother = ScrollSmoother.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        smooth: 0.9,
        effects: false,
        normalizeScroll: false,
      });

      // Pașii lecției: captura din dreapta se schimbă când pasul ajunge la mijlocul ecranului.
      const imagini = gsap.utils.toArray<HTMLElement>("[data-pas-imagine]");
      const pasi = gsap.utils.toArray<HTMLElement>("[data-pas]");
      const arata = (i: number) =>
        imagini.forEach((img, j) => gsap.to(img, { autoAlpha: i === j ? 1 : 0, y: i === j ? 0 : 12, duration: 0.35, overwrite: true }));
      pasi.forEach((pas, i) =>
        ScrollTrigger.create({ trigger: pas, start: "top 55%", end: "bottom 55%", onToggle: (st) => st.isActive && arata(i) })
      );
      const panou = document.querySelector("[data-pasi-panou]");
      const sectiune = document.querySelector("[data-pasi]");
      if (panou && sectiune) {
        // În ScrollSmoother, `position: sticky` nu funcționează: fixăm panoul cu ScrollTrigger.
        ScrollTrigger.create({
          trigger: panou,
          start: () => `top ${(antet?.offsetHeight ?? 0) + 48}px`,
          endTrigger: pasi[pasi.length - 1],
          end: "bottom 75%",
          pin: panou,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });
      }

      return () => {
        smoother.kill();
        html.classList.remove("cu-smoother");
      };
    });

    // Apariții discrete, pe toate ecranele.
    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
      gsap.from(el, {
        y: 18,
        autoAlpha: 0,
        duration: 0.6,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    // Cifrele urcă de la 0 când intră în ecran.
    gsap.utils.toArray<HTMLElement>("[data-numar]").forEach((el) => {
      const tinta = Number(el.dataset.numar) || 0;
      const obiect = { v: 0 };
      gsap.to(obiect, {
        v: tinta,
        duration: 1.2,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
        onUpdate: () => {
          el.textContent = Math.round(obiect.v).toLocaleString("ro-RO");
        },
      });
    });

    return () => {
      mm.revert();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return null;
}
