import type { LinkControls } from '../link-controls.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { useReplacedText } from '../text-replacing.ts';

interface PageTextProps {
  readonly markup: string | readonly string[] | undefined;
  readonly links: LinkControls;
}

const LIST_ITEM = /<li>/gi;
const PICTURE_GAP = /<img[^>]*>(?:\s*<br\s*\/?>)*/gi;

export const PageText = (props: PageTextProps) => {
  const showText = useReplacedText();
  const paragraphs = () => [props.markup ?? ''].flat().map(showText);
  return (
    <LinkedText
      markup={paragraphs().join('\n\n').replaceAll(PICTURE_GAP, '<br>').replaceAll(LIST_ITEM, '• ')}
      links={props.links}
      hasStyles
    />
  );
};
