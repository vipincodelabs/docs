"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const towns = ["Porto", "Ghent", "Bergen", "Split"];

export default function Horizontal() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const track = root.current!.querySelector<HTMLElement>(".track")!;
    const distance = () => track.scrollWidth - window.innerWidth;

    // 1. Scroll down moves the track to the left
    const slide = gsap.to(track, {
      x: () => -distance(),
      ease: "none", // needed for containerAnimation
      scrollTrigger: {
        trigger: ".stage",
        start: "top top",
        end: () => `+=${distance()}`,
        pin: true,
        scrub: true,
        invalidateOnRefresh: true, // measure again after a resize
      },
    });

    // 2. A trigger inside the moving track
    gsap.utils.toArray<HTMLElement>(".town").forEach((town) => {
      gsap.from(town.querySelector("h2"), {
        y: 60,
        opacity: 0,
        duration: 0.5,
        scrollTrigger: { trigger: town, containerAnimation: slide, start: "left 70%", toggleActions: "play none none reverse" },
      });
    });
  }, { scope: root });

  return (
    <div ref={root}>
      <p className="grid h-[60vh] place-items-center text-lg">Scroll down to go right</p>
      <section className="stage h-screen overflow-hidden bg-stone-100">
        <div className="track flex h-full w-max">
          {towns.map((town, i) => (
            <article key={town} className={`town grid h-full w-[80vw] place-items-center ${["bg-amber-200", "bg-emerald-200", "bg-sky-200", "bg-rose-200"][i]}`}><h2 className="text-6xl font-semibold">{town}</h2></article>
          ))}
        </div>
      </section>
      <p className="grid h-[60vh] place-items-center text-lg">Down again</p>
    </div>
  );
}
