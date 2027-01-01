"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

function Unsafe() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.to(box.current, { rotation: 360, duration: 2, repeat: -1, ease: "none" }); // nobody stops this
  }, []);
  return <div ref={box} className="size-14 rounded-xl bg-rose-500" />;
}

function Safe() {
  const box = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.to(box.current, { rotation: 360, duration: 2, repeat: -1, ease: "none" }); // stopped on unmount
  });
  return <div ref={box} className="size-14 rounded-xl bg-emerald-600" />;
}

export default function Cleanup() {
  const [show, setShow] = useState(true);
  const [running, setRunning] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setRunning(gsap.globalTimeline.getChildren(true, true, false).filter((tween) => tween.isActive()).length), 200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-80 text-center">
      <button onClick={() => setShow(!show)} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">{show ? "Unmount" : "Mount"} both</button>
      <div className="my-6 flex h-14 justify-center gap-10">{show && <><Unsafe /><Safe /></>}</div>
      <p>Tweens still running: <strong>{running}</strong></p>
      <p className="mt-1 text-sm text-slate-600">Press the button many times and watch the number grow.</p>
    </div>
  );
}
