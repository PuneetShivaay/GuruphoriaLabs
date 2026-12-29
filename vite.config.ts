import { execFileSync } from "node:child_process";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "release-revision",
      apply: "build",
      transformIndexHtml() {
        const revision =
          process.env.COMMIT_REF ||
          execFileSync("git", ["rev-parse", "HEAD"], {
            encoding: "utf8",
          }).trim();
        if (!/^[a-f0-9]{40}$/.test(revision))
          throw new Error("Expected a full Git revision");
        return [
          {
            tag: "meta",
            attrs: { name: "release-revision", content: revision },
            injectTo: "head",
          },
        ];
      },
    },
  ],
});
