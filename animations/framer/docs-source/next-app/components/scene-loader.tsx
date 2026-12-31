"use client";

import dynamic from "next/dynamic";

// The space is reserved, so the page does not jump when the scene arrives.
const HeavyScene = dynamic(() => import("./heavy-scene"), {
  ssr: false, // only for things that cannot run on the server
  loading: () => <div className="size-40 bg-slate-100" />,
});

export function SceneLoader() {
  return <HeavyScene />;
}
