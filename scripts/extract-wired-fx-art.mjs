// Copies the official Variable FX art out of a Habbo AIR client into src/assets/images/wired/fx.
//
// Usage: node scripts/extract-wired-fx-art.mjs <HabboAir.named.swf> [ffdec.sh]
//
// The SWF must be the "named" one, where every embedded asset has a unique symbol name.
// HabboRoomObjectVisualizationLib maps each "variablefx_*" asset name to that symbol.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'src', 'assets', 'images', 'wired', 'fx');
const LIB_CLASS = 'HabboRoomObjectVisualizationLib';

const [swf, ffdec = '/home/debian/tools/ffdec/ffdec.sh'] = process.argv.slice(2);

if (!swf) {
    console.error('Usage: node scripts/extract-wired-fx-art.mjs <HabboAir.named.swf> [ffdec.sh]');
    process.exit(1);
}

const work = mkdtempSync(join(tmpdir(), 'wired-fx-art-'));
const ffdecRun = (...args) => execFileSync(ffdec, ['-cli', ...args], { stdio: ['ignore', 'ignore', 'inherit'] });

try {
    ffdecRun('-selectclass', LIB_CLASS, '-export', 'script', join(work, 'lib'), swf);
    ffdecRun('-export', 'image,binaryData', join(work, 'assets'), swf);

    const lib = readFileSync(join(work, 'lib', 'scripts', `${LIB_CLASS}.as`), 'utf8');
    const symbols = new Map([...lib.matchAll(/public static var variablefx_(\w+):Class = ([^;]+);/g)].map((match) => [match[1], match[2].trim()]));

    // ffdec names each file "<character id>_<symbol>.<ext>".
    const exported = new Map();

    for (const folder of ['images', 'binaryData']) {
        for (const file of readdirSync(join(work, 'assets', folder))) {
            exported.set(file.replace(/^\d+_/, '').replace(/\.(png|bin)$/, ''), join(work, 'assets', folder, file));
        }
    }

    const provenance = ['asset,air_export,sha256'];
    let iconMetadata = null;

    for (const [name, symbol] of [...symbols].sort()) {
        const source = exported.get(symbol);

        if (!source) throw new Error(`No exported file for variablefx_${name} (${symbol}).`);

        if (name === 'icon_metadata') {
            iconMetadata = readFileSync(source, 'utf8');
            continue;
        }

        if (!source.endsWith('.png')) continue;

        const target = `${name}.png`;

        copyFileSync(source, join(OUT, target));
        provenance.push(`${target},${symbol},${createHash('sha256').update(readFileSync(source)).digest('hex')}`);
    }

    if (iconMetadata) {
        const offsets = Object.fromEntries([...iconMetadata.matchAll(/<icon name="([^"]+)" x="(-?\d+)" y="(-?\d+)"/g)].map((match) => [match[1], [Number(match[2]), Number(match[3])]]));

        writeFileSync(join(OUT, 'icon-offsets.json'), `${JSON.stringify(offsets, null, 4)}\n`);
    }

    writeFileSync(join(OUT, 'provenance.csv'), `${provenance.join('\n')}\n`);
    console.log(`Wrote ${provenance.length - 1} images from ${basename(swf)} to ${OUT}`);
} finally {
    rmSync(work, { recursive: true, force: true });
}
