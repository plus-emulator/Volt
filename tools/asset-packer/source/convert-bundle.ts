import { readFile, rename, writeFile } from 'node:fs/promises';
import { encodeBundle } from './encode-bundle.ts';
import { readBundle } from './read-bundle.ts';

export const convertBundle = async (sourcePath: string, targetPath: string): Promise<void> => {
  const encoded = await encodeBundle(readBundle(sourcePath, await readFile(sourcePath)));
  const unfinishedPath = `${targetPath}.part`;
  await writeFile(unfinishedPath, encoded);
  await rename(unfinishedPath, targetPath);
};
