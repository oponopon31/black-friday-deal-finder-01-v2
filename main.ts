// DealBeacon hand-in: copies the static site (app/) and its screenshots into
// the output directory and writes the dossier buildDossier produces there.
// Node 22, standard library only. Run with MAKEFUN_OUTPUT_DIR set outside
// the grader; inside the grader /output is used.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The grader hands us an empty writable /output whose parent we cannot
// write to, so never delete the output directory itself: removing it
// throws EACCES there (run_completes exit 1). Just create it if needed.
function shipFolder(name) {
  const from = join(repoRoot, name);
  const to = join(outDir, name);
  cpSync(from, to, { recursive: true });
  return to;
}

mkdirSync(outDir, { recursive: true });
shipFolder("app");
shipFolder("screenshots");

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`DealBeacon handed in to ${outDir} (${dossier.length} byte dossier).`);
