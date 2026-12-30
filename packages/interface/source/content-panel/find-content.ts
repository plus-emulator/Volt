import type { FurnitureContent } from '@volt/world';

type ContentOfKind<Kind extends FurnitureContent['kind']> = Extract<FurnitureContent, { readonly kind: Kind }>;

const hasKind = <Kind extends FurnitureContent['kind']>(
  content: FurnitureContent,
  kind: Kind,
): content is ContentOfKind<Kind> => content.kind === kind;

export const findContent = <Kind extends FurnitureContent['kind']>(
  content: FurnitureContent,
  kind: Kind,
): ContentOfKind<Kind> | undefined => (hasKind(content, kind) ? content : undefined);
