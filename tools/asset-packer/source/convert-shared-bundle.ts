import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { encodeBundle } from './encode-bundle.ts';
import { readBundle } from './read-bundle.ts';
import { splitSharedBundle } from './split-shared-bundle.ts';

export const convertSharedBundle = async (sourcePath: string, targetFolder: string): Promise<void> => {
  const shared = readBundle(sourcePath, await readFile(sourcePath));
  const unfinishedFolder = `${targetFolder}.part`;
  await rm(unfinishedFolder, { recursive: true, force: true });
  await mkdir(unfinishedFolder);
  await Promise.all(
    splitSharedBundle(shared)
      .entries()
      .map(async ([id, garment]) => writeFile(join(unfinishedFolder, `${id}.volt`), await encodeBundle(garment))),
  );
  await rm(targetFolder, { recursive: true, force: true });
  await rename(unfinishedFolder, targetFolder);
};
