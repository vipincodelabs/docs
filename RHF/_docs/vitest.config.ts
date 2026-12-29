import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
export default defineConfig({
  resolve: { alias: {
    "@/components/ui": fileURLToPath(new URL("./checks/ui", import.meta.url)),
    "@/components/forms": fileURLToPath(new URL("./examples", import.meta.url)),
    "@/registry/new-york-v4/ui": fileURLToPath(new URL("./checks/ui", import.meta.url)),
  } },
  test: {
    environment: "jsdom",
    setupFiles: ["./examples/vitest.setup.ts"],
    include: ["examples/*.test.tsx", "checks/*.test.{ts,tsx}"],
  },
});
