/**
 * esbuild build script for unshort-safari.
 *
 * Bundles each TypeScript entry point into a self-contained JS file
 * placed directly inside the `extension/` directory that Safari reads.
 *
 * Usage:
 *   node build.mjs           — single build
 *   node build.mjs --watch   — watch mode (rebuild on source change)
 */

import * as esbuild from "esbuild";
import { copyFileSync, mkdirSync } from "fs";
import { dirname } from "path";

const watch = process.argv.includes("--watch");

/** @type {import('esbuild').BuildOptions} */
const sharedOptions = {
  bundle: true,
  format: "iife",
  target: ["safari16"],
  logLevel: "info",
  minify: !watch,
};

const entryPoints = [
  { in: "src/background.ts",   out: "extension/background" },
  { in: "src/content/content.ts", out: "extension/content" },
  { in: "src/popup/popup.ts",  out: "extension/popup/popup" },
];

if (watch) {
  // In watch mode, create one context per entry so esbuild can hot-rebuild.
  const contexts = await Promise.all(
    entryPoints.map(({ in: entryIn, out }) =>
      esbuild.context({ ...sharedOptions, entryPoints: [entryIn], outfile: `${out}.js` })
    )
  );
  await Promise.all(contexts.map((ctx) => ctx.watch()));
  console.log("Watching for changes… (Ctrl-C to stop)");
} else {
  await esbuild.build({
    ...sharedOptions,
    entryPoints: entryPoints.map(({ in: entryIn, out }) => ({
      in: entryIn,
      out,
    })),
    outdir: ".",
  });
  console.log("Build complete.");
}
