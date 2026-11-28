// main.ts — the hand-in program for the Hearth household budget entry.
// It runs on Node 22 with only the standard library. It copies the site
// (app/) and its screenshots (screenshots/) from beside this file into the
// output directory — /output on the grader, or MAKEFUN_OUTPUT_DIR anywhere
// else — and writes /output/dossier.json with the vendored make.fun library
// (vendor/makefun-frontend.ts, copied from the kit unchanged), so the judge
// reads exactly the site that was built. The run is deterministic: two runs
// write the same bytes.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The caps below mirror the gate's own limits: at most 4 screenshots of
// 256 KiB each, at most 993 files and directories totalling 16 MiB in app/,
// and the dossier text capped at 160 KiB. An entry past any of them is
// refused by buildDossier before it can be written.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
