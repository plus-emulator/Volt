import type { LinkControls } from '../link-controls.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';

interface PageTextProps {
  readonly markup: string | undefined;
  readonly links: LinkControls;
}

const LIST_ITEM = /<li>/gi;
const PICTURE_GAP = /<img[^>]*>(?:\s*<br\s*\/?>)*/gi;

export const PageText = (props: PageTextProps) => (
  <LinkedText
    markup={(props.markup ?? '').replaceAll(PICTURE_GAP, '<br>').replaceAll(LIST_ITEM, '• ')}
    links={props.links}
    hasStyles
  />
);
