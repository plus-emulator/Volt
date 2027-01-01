import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { type BundleFile, readHabFiles } from './read-bundle.ts';

export type Images = (name: string) => Buffer;

export class MissingFileError extends Error {}

const readFiles = async (bundlePath: string): Promise<readonly BundleFile[]> => {
  if (!existsSync(bundlePath)) throw new MissingFileError(`${bundlePath} does not exist`);
  const bundle = await readFile(bundlePath);
  try {
    return readHabFiles(bundle);
  } catch (cause) {
    throw new Error(`${bundlePath} is damaged`, { cause });
  }
};

export const openImages = async (bundlePath: string): Promise<Images> => {
  const files = new Map((await readFiles(bundlePath)).map(({ content, name }) => [name, content]));
  return (name) => {
    const image = files.get(name);
    if (!image) throw new MissingFileError(`${basename(bundlePath)} has no file ${name}`);
    return image;
  };
};
