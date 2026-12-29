import { basename, extname } from 'node:path';
import { inflateSync } from 'node:zlib';
import { type JsonObject, readObject, readObjects } from './read-json.ts';
import { type Picture, readPng } from './read-png.ts';

const HAB_SIGNATURE = 'HAB\0';
const HAB_HEADER_BYTES = 20;
const SHORT_BYTES = 2;
const LONG_BYTES = 4;

export interface BundleFile {
  readonly name: string;
  readonly content: Buffer;
}

export interface SourceBundle {
  readonly name: string;
  readonly description: JsonObject;
  readonly picture: Picture | undefined;
}

export const readHabFiles = (bundle: Buffer): readonly BundleFile[] => {
  if (!bundle.toString('latin1').startsWith(HAB_SIGNATURE)) throw new Error('The file is not a HAB bundle');
  const payloadStart = HAB_HEADER_BYTES + bundle.readUInt32LE(8);
  const index: unknown = JSON.parse(inflateSync(bundle.subarray(HAB_HEADER_BYTES, payloadStart)).toString());
  return readObjects(readObject(index)['entries']).map(({ compression, name, offset, storedLength }) => {
    const start = payloadStart + Number(offset);
    const stored = bundle.subarray(start, start + Number(storedLength));
    return { name: String(name), content: compression === 'deflate' ? inflateSync(stored) : stored };
  });
};

const readNitroFiles = (bundle: Buffer): readonly BundleFile[] => {
  let position = SHORT_BYTES;
  return Array.from({ length: bundle.readUInt16BE(0) }, () => {
    const nameStart = position + SHORT_BYTES;
    const nameEnd = nameStart + bundle.readUInt16BE(position);
    const contentStart = nameEnd + LONG_BYTES;
    position = contentStart + bundle.readUInt32BE(nameEnd);
    return {
      name: bundle.toString('utf8', nameStart, nameEnd),
      content: inflateSync(bundle.subarray(contentStart, position)),
    };
  });
};

export const readBundle = (path: string, bundle: Buffer): SourceBundle => {
  const extension = extname(path);
  const files = extension === '.nitro' ? readNitroFiles(bundle) : readHabFiles(bundle);
  const description = files.find(({ name }) => name.endsWith('.json'));
  if (!description) throw new Error('The bundle has no description');
  const content: unknown = JSON.parse(description.content.toString());
  const image = files.find(({ name }) => /\.(?:png|webp)$/.test(name));
  return {
    name: basename(path, extension),
    description: readObject(content),
    picture: image && readPng(image.content),
  };
};
