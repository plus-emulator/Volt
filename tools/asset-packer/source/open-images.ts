import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { readHabFiles } from './read-bundle.ts';

export type Images = (name: string) => Buffer;

export const openImages = async (bundlePath: string): Promise<Images> => {
  const files = new Map(readHabFiles(await readFile(bundlePath)).map(({ content, name }) => [name, content]));
  return (name) => {
    const image = files.get(name);
    if (!image) throw new Error(`${basename(bundlePath)} has no image ${name}`);
    return image;
  };
};
