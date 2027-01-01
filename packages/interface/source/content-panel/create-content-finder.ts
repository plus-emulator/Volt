import type { FurnitureContent } from '@volt/world';
import type { OpenedFurniture } from '../opened-furniture.ts';

export type PanelContent = FurnitureContent | OpenedFurniture;

type ContentOfKind<Kind extends PanelContent['kind']> = Extract<PanelContent, { readonly kind: Kind }>;

const hasKind = <Kind extends PanelContent['kind']>(
  content: PanelContent,
  kind: Kind,
): content is ContentOfKind<Kind> => content.kind === kind;

export const createContentFinder =
  (readContent: () => PanelContent) =>
  <Kind extends PanelContent['kind']>(kind: Kind): ContentOfKind<Kind> | undefined => {
    const content = readContent();
    return hasKind(content, kind) ? content : undefined;
  };
