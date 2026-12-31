"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

function Dialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  // showModal gives us the focus trap and makes the page behind inert.
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault(); // Escape: let the exit animation run first
        onClose();
      }}
      className="fixed inset-0 m-0 grid h-dvh max-h-none w-screen max-w-none place-items-center bg-transparent p-6"
    >
      <motion.div
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-950/60"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8, transition: { duration: 0.15 } }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
        className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
      >
        <h2 id="dialog-title" className="text-lg font-semibold">Delete this project?</h2>
        <p className="mt-2 text-sm text-slate-500">You cannot undo this action.</p>
        <div className="mt-6 flex justify-end gap-2 text-sm">
          <button onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2">Cancel</button>
          <button onClick={onClose} className="rounded-lg bg-rose-700 px-4 py-2 text-white">Delete</button>
        </div>
      </motion.div>
    </dialog>
  );
}

export default function ModalExample() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button ref={trigger} onClick={() => setOpen(true)} className="rounded-lg bg-slate-900 px-5 py-2.5 text-white">
        Open dialog
      </button>
      <AnimatePresence onExitComplete={() => trigger.current?.focus()}>
        {open && <Dialog key="dialog" onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
