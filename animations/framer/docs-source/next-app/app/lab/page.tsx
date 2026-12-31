import { LazyProvider } from "@/components/motion/lazy-provider";
import { SceneLoader } from "@/components/scene-loader";

export default function LabPage() {
  return (
    <LazyProvider>
      <main className="p-6">
        <SceneLoader />
      </main>
    </LazyProvider>
  );
}
