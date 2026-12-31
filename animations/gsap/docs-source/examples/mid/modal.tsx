"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function Modal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const tl = useRef<gsap.core.Timeline>(null);

  useGSAP(() => {
    tl.current = gsap.timeline({ paused: true, onReverseComplete: () => dialog.current?.close() })
      .from(".shade", { opacity: 0, duration: 0.25 })
      .from(".box", { y: 40, scale: 0.95, autoAlpha: 0, duration: 0.4, ease: "power3.out" }, "<0.05");
  }, { scope: dialog });

  const open = () => {
    dialog.current?.showModal(); // the browser handles focus and the Tab key
    tl.current?.play();
  };
  const close = () => tl.current?.reverse(); // the dialog closes when this is finished

  return (
    <>
      <button onClick={open} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Delete project</button>
      <dialog
        ref={dialog}
        aria-labelledby="modal-title"
        onCancel={(event) => { event.preventDefault(); close(); }}
        className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none place-items-center bg-transparent open:grid backdrop:bg-transparent"
      >
        <div onClick={close} className="shade absolute inset-0 bg-slate-950/60" />
        <div className="box relative w-72 rounded-2xl bg-white p-6">
          <h2 id="modal-title" className="text-lg font-semibold">Delete this project?</h2>
          <p className="mt-2 text-slate-600">You cannot undo this.</p>
          <div className="mt-6 flex justify-end gap-2">
            <button autoFocus onClick={close} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Keep it</button>
            <button onClick={close} className="rounded-lg bg-rose-700 px-4 py-2 text-sm text-white">Delete</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
