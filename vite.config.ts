import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// BASE_PATH: "/" for https://YusufTrend.github.io/ (default). Use "/repo-name/" for a project page.
export default defineConfig({ base: process.env.BASE_PATH || "/", plugins: [react(), tailwindcss()] });
