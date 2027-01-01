"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const photos = [
  { name: "Dune", art: "from-amber-100 to-orange-600" }, { name: "Reef", art: "from-teal-100 to-cyan-700" },
  { name: "Pine", art: "from-lime-100 to-emerald-800" }, { name: "Dusk", art: "from-rose-200 to-indigo-900" },
  { name: "Salt", art: "from-stone-50 to-stone-500" },
];

export default function HorizontalGallery() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add("(min-width: 640px) and (prefers-reduced-motion: no-preference)", () => {
      const track = root.current!.querySelector<HTMLElement>(".track")!;
      const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);

      const slide = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: { trigger: ".stage", pin: true, start: "top top", end: () => `+=${distance()}`, scrub: 1, invalidateOnRefresh: true },
      });
      gsap.to(".progress", { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".stage", start: "top top", end: () => `+=${distance()}`, scrub: 1, invalidateOnRefresh: true } });

      // The picture moves a little inside its frame
      gsap.utils.toArray<HTMLElement>(".art").forEach((art) => {
        gsap.fromTo(art, { xPercent: -12 }, { xPercent: 12, ease: "none", scrollTrigger: { trigger: art.parentElement, containerAnimation: slide, start: "left right", end: "right left", scrub: true } });
      });
    });
  }, { scope: root });

  return (
    <div ref={root}>
      <p className="grid h-[60vh] place-items-center text-lg">Scroll down</p>
      <section className="stage relative flex h-screen flex-col justify-center overflow-hidden bg-slate-950 text-white">
        {/* On a phone this is a normal row that you swipe */}
        <div className="track flex w-full snap-x gap-6 overflow-x-auto px-8 sm:w-max sm:snap-none sm:overflow-visible">
          {photos.map((photo) => (
            <figure key={photo.name} className="w-[70vw] shrink-0 snap-center sm:w-[44vw]">
              <div className="h-[55vh] overflow-hidden rounded-2xl"><div className={`art h-full scale-x-130 bg-linear-to-br ${photo.art}`} /></div>
              <figcaption className="mt-3 text-lg">{photo.name}</figcaption>
            </figure>
          ))}
        </div>
        <div className="absolute inset-x-8 bottom-6 hidden h-0.5 bg-white/20 sm:block"><div className="progress h-full origin-left scale-x-0 bg-white" /></div>
      </section>
      <p className="grid h-[60vh] place-items-center text-lg">The end of the row</p>
    </div>
  );
}
