import type { BundleFile } from './read-bundle.ts';

const WIDTH_POSITION = 16;
const HEIGHT_POSITION = 20;

export interface BubbleImage {
  readonly content: Buffer;
  readonly width: number;
  readonly height: number;
}

export interface BubbleStyle {
  readonly id: number;
  readonly isChoosable: boolean;
  readonly isNotice: boolean;
  readonly isAnonymous: boolean;
  readonly textColor: string;
  readonly measures: (name: string) => readonly number[];
  readonly base: BubbleImage;
  readonly preview: BubbleImage;
  readonly tint: BubbleImage | undefined;
  readonly pointer: BubbleImage | undefined;
  readonly icon: BubbleImage | undefined;
  readonly emblem: BubbleImage | undefined;
  readonly tallEmblem: BubbleImage | undefined;
}

type FileFinder = (name: string) => Buffer | undefined;

const readImage = (content: Buffer | undefined): BubbleImage | undefined =>
  content && {
    content,
    width: content.readUInt32BE(WIDTH_POSITION),
    height: content.readUInt32BE(HEIGHT_POSITION),
  };

const readProperties = (text: string): ReadonlyMap<string, string> =>
  new Map([...text.matchAll(/^(\w+)\s*=\s*(.*?)\s*$/gm)].map(([, name = '', value = '']) => [name, value]));

const readStyle = (tag: string, findFile: FileFinder): BubbleStyle => {
  const attributes = new Map([...tag.matchAll(/(\w+)="([^"]*)"/g)].map(([, name = '', value = '']) => [name, value]));
  const prefix = `style_${attributes.get('assetId')}`;
  const properties = readProperties(findFile(`${prefix}_regpoints`)?.toString() ?? '');
  const base = readImage(findFile(`${prefix}_chat_bubble_base`));
  const preview = readImage(findFile(`${prefix}_selector_preview`));
  if (!base || !preview) throw new Error(`The bubble style ${prefix} has no image`);
  return {
    id: Number(attributes.get('id')),
    isChoosable: attributes.get('systemStyle') !== 'true',
    isNotice: attributes.get('notification') === 'true',
    isAnonymous: properties.get('anonymous') === 'true',
    textColor: (properties.get('textColorRGB') ?? '0x000000').replace('0x', '#').toLowerCase(),
    measures: (name) => properties.get(name)?.split(',').map(Number) ?? [],
    base,
    preview,
    tint: readImage(findFile(`${prefix}_chat_bubble_color`)),
    pointer: readImage(findFile(`${prefix}_chat_bubble_pointer`)),
    icon: readImage(findFile(`${prefix}_icon`)),
    emblem: readImage(findFile(`${prefix}_chat_bubble_emblem`)),
    tallEmblem: readImage(findFile(`${prefix}_chat_bubble_emblem_multiline`)),
  };
};

export const readBubbleStyles = (files: readonly BundleFile[]): readonly BubbleStyle[] => {
  const contents = new Map(files.map(({ content, name }) => [name, content]));
  const list = contents.get('chatstyles_xml')?.toString() ?? '';
  return [...list.matchAll(/<style [^>]*>/g)].map(([tag]) => readStyle(tag, (name) => contents.get(name)));
};
