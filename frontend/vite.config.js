import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import basicSsl from "@vitejs/plugin-basic-ssl";

export default defineConfig({
  plugins: [react(), process.env.HTTPS === "true" ? basicSsl() : null].filter(Boolean),
  test: {
    environment: "jsdom",
    setupFiles: "./vitest.setup.js",
    globals: true,
    include: ["src/tests/**/*.test.{js,jsx}"]
  }
});
