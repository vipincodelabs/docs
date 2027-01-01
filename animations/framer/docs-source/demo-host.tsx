import { MotionConfig } from "motion/react";
import { createRoot } from "react-dom/client";
import { demos } from "./.registry";

const params = new URLSearchParams(location.search);
const name = params.get("d") ?? "";
const Demo = demos[name];
document.title = `${name} · Motion demo`;

createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    {!Demo ? <p>Demo not found: {name}</p>
      : params.has("full") ? <Demo />
      : <div className="grid min-h-screen place-items-center p-6"><Demo /></div>}
  </MotionConfig>,
);
