import type { FurnitureContent } from '@volt/world';

type ContentOfKind<Kind extends FurnitureContent['kind']> = Extract<FurnitureContent, { readonly kind: Kind }>;

const hasKind = <Kind extends FurnitureContent['kind']>(
  content: FurnitureContent,
  kind: Kind,
): content is ContentOfKind<Kind> => content.kind === kind;

export const createContentFinder =
  (readContent: () => FurnitureContent) =>
  <Kind extends FurnitureContent['kind']>(kind: Kind): ContentOfKind<Kind> | undefined => {
    const content = readContent();
    return hasKind(content, kind) ? content : undefined;
  };
