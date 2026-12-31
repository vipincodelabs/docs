import * as motion from "motion/react-client";

// No "use client" here. This page is a Server Component.
export default function HomePage() {
  return (
    <main className="p-6">
      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl font-semibold"
      >
        Hello from the server
      </motion.h1>
    </main>
  );
}
