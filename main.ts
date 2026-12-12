// Hand-in program for The Lantern Archive, a roguelike deckbuilder.
// Copies game/ and screenshots/ from this repository into the output
// directory (/output in the grader, $MAKEFUN_OUTPUT_DIR elsewhere) and
// writes dossier.json with the kit's buildDossier, byte for byte.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps for this bounty: game/ at most 993 entries and
// 48 MiB, screenshots at most 4 files of 256 KiB, dossier 1.5 MiB.
const CAPS = {
  gameMaxFiles: 993,
  gameMaxBytes: 48 * 1024 * 1024,
  screenshotsMax: 4,
  screenshotMaxBytes: 256 * 1024,
  dossierMaxBytes: Math.floor(1.5 * 1024 * 1024),
};

function clearContents(dir: string): void {
  // Clear only what is inside the output directory; the directory
  // itself belongs to the grader and must never be recreated.
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

function countEntries(dir: string): { entries: number; bytes: number } {
  let entries = 0;
  let bytes = 0;
  const walk = (at: string): void => {
    for (const name of readdirSync(at)) {
      const path = join(at, name);
      const info = statSync(path);
      entries += 1;
      if (info.isDirectory()) walk(path);
      else bytes += info.size;
    }
  };
  walk(dir);
  return { entries, bytes };
}

function main(): void {
  const gameDir = join(here, 'game');
  const shotsDir = join(here, 'screenshots');
  if (!existsSync(join(gameDir, 'index.html'))) {
    console.error('main.ts: game/index.html is missing');
    process.exit(1);
  }

  const game = countEntries(gameDir);
  if (game.entries > CAPS.gameMaxFiles || game.bytes > CAPS.gameMaxBytes) {
    console.error(
      `main.ts: game/ is ${game.entries} entries and ${game.bytes} bytes, ` +
      `over the ${CAPS.gameMaxFiles}-entry / ${CAPS.gameMaxBytes}-byte cap`);
    process.exit(1);
  }
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.'))
    : [];
  if (shots.length < 3 || shots.length > CAPS.screenshotsMax) {
    console.error(`main.ts: screenshots/ holds ${shots.length} images, need 3 or 4`);
    process.exit(1);
  }
  for (const name of shots) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > CAPS.screenshotMaxBytes) {
      console.error(`main.ts: screenshots/${name} is ${size} bytes, over ${CAPS.screenshotMaxBytes}`);
      process.exit(1);
    }
  }

  clearContents(out);
  copyTree(gameDir, join(out, 'game'));
  copyTree(shotsDir, join(out, 'screenshots'));

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(out, {
      text_max_bytes: 160 * 1024,
      screenshots: { max: CAPS.screenshotsMax, max_bytes: CAPS.screenshotMaxBytes },
      game_max_files: CAPS.gameMaxFiles,
      game_max_bytes: CAPS.gameMaxBytes,
      game_path_max_bytes: 1000,
    });
  } catch (err) {
    console.error(`main.ts: buildDossier refused this entry: ${(err as Error).message}`);
    process.exit(1);
  }
  if (dossier.byteLength > CAPS.dossierMaxBytes) {
    console.error(
      `main.ts: dossier.json is ${dossier.byteLength} bytes, over ${CAPS.dossierMaxBytes}`);
    process.exit(1);
  }
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(
    `The Lantern Archive handed in: game/ ${game.entries} entries, ` +
    `${shots.length} screenshots, dossier.json ${dossier.byteLength} bytes -> ${out}`);
}

main();
