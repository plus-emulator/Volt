import { glob, readFile, stat, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { convertBundle } from './convert-bundle.ts';
import { convertSharedBundle } from './convert-shared-bundle.ts';

const CONVERTER_REVISION = '1';
const SHARED_BUNDLE = /(\/|^)hh_human_(?!body)\w+$/;
const BUNDLES_BETWEEN_REPORTS = 1000;

const [folder] = process.argv.slice(2);
if (!folder) throw new Error('Usage: convert-assets <folder>');

const sourceByTarget = new Map<string, string>();
for await (const source of glob('**/*.{hab,nitro}', { cwd: folder })) {
  const plainPath = source.replace(/\.\w+$/, '');
  const target = SHARED_BUNDLE.test(plainPath) ? plainPath : `${plainPath}.volt`;
  const otherSource = sourceByTarget.get(target);
  if (otherSource) throw new Error(`${otherSource} and ${source} both become ${target}, so remove one of them`);
  sourceByTarget.set(target, source);
}
if (sourceByTarget.size === 0) throw new Error(`${folder} holds no .hab or .nitro bundles`);

const revisionPath = join(folder, 'converter-revision.txt');
const lastRevision = await readFile(revisionPath, 'utf8').catch(() => undefined);
if (lastRevision !== CONVERTER_REVISION) await writeFile(revisionPath, CONVERTER_REVISION);
const { mtimeMs: revisionTime } = await stat(revisionPath);

const isConverted = async (sourcePath: string, targetPath: string): Promise<boolean> => {
  const [source, target] = await Promise.all([stat(sourcePath), stat(targetPath).catch(() => undefined)]);
  return target !== undefined && target.mtimeMs >= Math.max(source.ctimeMs, revisionTime);
};

let convertedCount = 0;
let failedCount = 0;
let unchangedCount = 0;

const convertSource = async ([target, source]: readonly [target: string, source: string]): Promise<void> => {
  const sourcePath = join(folder, source);
  const targetPath = join(folder, target);
  if (await isConverted(sourcePath, targetPath)) {
    unchangedCount += 1;
    return;
  }
  try {
    await (SHARED_BUNDLE.test(target) ? convertSharedBundle : convertBundle)(sourcePath, targetPath);
    convertedCount += 1;
    if (convertedCount % BUNDLES_BETWEEN_REPORTS === 0) console.log(`Converted ${convertedCount} bundles`);
  } catch (error) {
    failedCount += 1;
    console.error(`${source}: ${String(error)}`);
  }
};

await Readable.from(sourceByTarget).forEach(convertSource, { concurrency: availableParallelism() });
console.log(`Converted ${convertedCount} bundles, ${failedCount} failed, ${unchangedCount} did not change`);
if (failedCount > 0) process.exitCode = 1;
