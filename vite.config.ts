import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const page = (name: string) => fileURLToPath(new URL(`demo/${name}.html`, import.meta.url));
// The demo takes 8575 and the tests 8576, from this package's own block of ports, 8575 to 8599.
export default defineConfig({
  root: "demo",
  base: "./",
  publicDir: false,
  server: { host: "127.0.0.1", port: Number(process.env.PORT ?? 8575), strictPort: true },
  build: {
    outDir: "../site",
    emptyOutDir: true,
    chunkSizeWarningLimit: 1500,
    rollupOptions: { input: { index: page("index"), embed: page("embed") } },
  },
});
