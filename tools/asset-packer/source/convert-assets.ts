import { glob, stat } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { convertBundle } from './convert-bundle.ts';

const [folder] = process.argv.slice(2);
if (!folder) throw new Error('Usage: convert-assets <folder>');

const readChangeTime = async (path: string): Promise<number> => {
  const stats = await stat(path).catch(() => undefined);
  return stats?.mtimeMs ?? 0;
};

const sourcePaths = glob('**/*.{hab,nitro}', { cwd: folder });
let convertedCount = 0;
let failedCount = 0;

const convertRemaining = async (): Promise<void> => {
  for await (const relativePath of sourcePaths) {
    const sourcePath = join(folder, relativePath);
    const targetPath = sourcePath.replace(/\.\w+$/, '.volt');
    if ((await readChangeTime(targetPath)) >= (await readChangeTime(sourcePath))) continue;
    try {
      await convertBundle(sourcePath, targetPath);
      convertedCount += 1;
    } catch (error) {
      failedCount += 1;
      console.error(`${relativePath}: ${String(error)}`);
    }
  }
};

await Promise.all(Array.from({ length: availableParallelism() }, convertRemaining));
console.log(`Converted ${convertedCount} bundles, ${failedCount} failed`);
if (failedCount > 0) process.exitCode = 1;
