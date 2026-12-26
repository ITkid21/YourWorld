import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = path.join(projectRoot, "dist");

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });

for (const directory of ["src", "public"]) {
  await cp(path.join(projectRoot, directory), path.join(outputDirectory, directory), {
    recursive: true,
  });
}

for (const file of ["styles.css", "Island.glb", "earth.glb"]) {
  await cp(path.join(projectRoot, file), path.join(outputDirectory, file));
}

const sourceHtml = await readFile(path.join(projectRoot, "index.html"), "utf8");
const deployHtml = sourceHtml
  .replace(/\s*<script type="importmap">[\s\S]*?<\/script>\s*/u, "\n")
  .replace(
    '<script type="module" src="./src/main.js"></script>',
    '<script type="module" src="./assets/main.js"></script>',
  );

if (deployHtml === sourceHtml || !deployHtml.includes("./assets/main.js")) {
  throw new Error("Could not prepare index.html for the production bundle.");
}

await writeFile(path.join(outputDirectory, "index.html"), deployHtml);

await build({
  entryPoints: [path.join(projectRoot, "src/main.js")],
  bundle: true,
  splitting: true,
  format: "esm",
  platform: "browser",
  target: ["es2020"],
  outdir: path.join(outputDirectory, "assets"),
  entryNames: "main",
  chunkNames: "chunks/[name]-[hash]",
  minify: true,
  sourcemap: false,
  logLevel: "info",
});
