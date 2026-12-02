import { defineConfig } from "vite";
import { existsSync } from "node:fs";
import { join } from "node:path";

// Vite opens the URL it actually serves, including when the preferred port is busy.
const chromePaths = [
  process.env.ProgramFiles,
  process.env["ProgramFiles(x86)"],
  process.env.LOCALAPPDATA,
].filter(Boolean).map(folder => join(folder, "Google", "Chrome", "Application", "chrome.exe"));

const chrome = process.platform === "win32"
  ? chromePaths.find(existsSync) || "chrome"
  : process.platform === "darwin" ? "Google Chrome" : "google-chrome";
process.env.BROWSER = chrome;

export default defineConfig({
  base: "./",
  server: { host: "127.0.0.1", port: 5180, open: true },
  preview: { host: "127.0.0.1", port: 4180, open: true },
});
