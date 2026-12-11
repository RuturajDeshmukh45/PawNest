import fs from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

function resolveBackendTarget() {
  if (process.env.VITE_API_TARGET) return process.env.VITE_API_TARGET;
  try {
    const envContent = fs.readFileSync(path.resolve(__dirname, "../backend/.env"), "utf-8");
    const match = envContent.match(/^\s*PORT\s*=\s*(\d+)/m);
    if (match) return `http://localhost:${match[1]}`;
  } catch {
    // Fallback to default backend port if backend/.env is not present
  }
  return "http://localhost:3000";
}

const backendTarget = resolveBackendTarget();

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: backendTarget,
        changeOrigin: true,
      },
      "/uploads": {
        target: backendTarget,
        changeOrigin: true,
      },
      "/socket.io": {
        target: backendTarget,
        ws: true,
        changeOrigin: true,
      },
    },
  },
});
