import { glob, stat } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { convertBundle } from './convert-bundle.ts';
import { convertSharedBundle } from './convert-shared-bundle.ts';

const SHARED_BUNDLE = /(\/|^)hh_human_(?!body)\w+$/;
const BUNDLES_BETWEEN_REPORTS = 1000;

const [folder] = process.argv.slice(2);
if (!folder) throw new Error('Usage: convert-assets <folder>');

const isConverted = async (sourcePath: string, targetPath: string): Promise<boolean> => {
  const [source, target] = await Promise.all([stat(sourcePath), stat(targetPath).catch(() => undefined)]);
  return target !== undefined && target.mtimeMs >= source.ctimeMs;
};

const sourcePaths = glob('**/*.{hab,nitro}', { cwd: folder });
let convertedCount = 0;
let failedCount = 0;
let unchangedCount = 0;

const convertRemaining = async (): Promise<void> => {
  for await (const relativePath of sourcePaths) {
    const sourcePath = join(folder, relativePath);
    const plainPath = sourcePath.replace(/\.\w+$/, '');
    const isShared = SHARED_BUNDLE.test(plainPath);
    const targetPath = isShared ? plainPath : `${plainPath}.volt`;
    if (await isConverted(sourcePath, targetPath)) {
      unchangedCount += 1;
      continue;
    }
    try {
      await (isShared ? convertSharedBundle : convertBundle)(sourcePath, targetPath);
      convertedCount += 1;
      if (convertedCount % BUNDLES_BETWEEN_REPORTS === 0) console.log(`Converted ${convertedCount} bundles`);
    } catch (error) {
      failedCount += 1;
      console.error(`${relativePath}: ${String(error)}`);
    }
  }
};

await Promise.all(Array.from({ length: availableParallelism() }, convertRemaining));
if (convertedCount + failedCount + unchangedCount === 0) throw new Error(`${folder} holds no .hab or .nitro bundles`);
console.log(`Converted ${convertedCount} bundles, ${failedCount} failed, ${unchangedCount} did not change`);
if (failedCount > 0) process.exitCode = 1;
