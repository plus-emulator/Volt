import { createUniqueId, type Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { BubbleBox } from './bubble-box.tsx';
import styles from './help-bubble.module.css';

interface HelpBubbleProps {
  readonly label: string;
  readonly isOpenAtFirst?: boolean;
  readonly isReplaced?: boolean;
  readonly children: SolidElement;
}

export const HelpBubble = (props: HelpBubbleProps) => {
  const bubbleId = createUniqueId();
  return (
    <>
      <button class={styles['opener']} type="button" popovertarget={bubbleId} aria-label={props.label}>
        <ArtIcon name="help-mark" title="i" />
      </button>
      <BubbleBox id={bubbleId} isOpenAtFirst={props.isOpenAtFirst} isReplaced={props.isReplaced}>
        {props.children}
      </BubbleBox>
    </>
  );
};
