// main.ts — COMETBREAK entrypoint (Node 22, standard library only).
// Copies game/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from
// vendor/makefun-game.ts. Deterministic: the same input writes the same
// bytes on every run (sorted copy order, no timestamps in the output).
import { chmodSync, cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = resolve(import.meta.dirname);
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The grader mounts /output itself (mode 0777, owned by root): our program
// may write inside it but must NEVER remove, rename, recreate or chmod the
// directory itself (rmSync(outputDir) fails EACCES and the run exits 1).
// Clear only the entries inside it; it starts empty, so this is a no-op
// on a fresh grader run and a true clean on a re-run.
mkdirSync(outputDir, { recursive: true });
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}

cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
// The gate refuses a dossier over 1.5 MiB; fail loudly here instead of
// handing the grader an entry it must reject.
if (dossier.length > 1572864) {
  throw new Error(`dossier.json is ${dossier.length} bytes, over the 1.5 MiB cap`);
}
writeFileSync(join(outputDir, 'dossier.json'), dossier);
// The grader reads /output as another user: dossier.json must be
// world-readable whatever the process umask is (a fresh write under a
// restrictive umask would otherwise come out 0660 and unreadable).
chmodSync(join(outputDir, 'dossier.json'), 0o644);
console.log(`COMETBREAK dossier written (${dossier.length} bytes) to ${outputDir}`);
