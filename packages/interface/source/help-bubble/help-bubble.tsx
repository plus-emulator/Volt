import { createSignal, createUniqueId, type Element as SolidElement, onSettled } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import styles from './help-bubble.module.css';

interface HelpBubbleProps {
  readonly label: string;
  readonly isOpenAtFirst?: boolean;
  readonly isReplaced?: boolean;
  readonly children: SolidElement;
}

const CLOSING = matchMedia('(width < 48rem)').matches ? 'auto' : 'manual';

export const HelpBubble = (props: HelpBubbleProps) => {
  loadPanelArt('help-bubble');
  const bubbleId = createUniqueId();
  const [bubble, setBubble] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  onSettled(() => {
    if (props.isOpenAtFirst) bubble()?.showPopover();
  });
  return (
    <>
      <button class={styles['opener']} type="button" popovertarget={bubbleId} aria-label={props.label}>
        <ArtIcon name="help-mark" title="i" />
      </button>
      <aside
        ref={setBubble}
        id={bubbleId}
        class={styles['bubble']}
        popover={CLOSING}
        data-replaced={props.isReplaced ? '' : undefined}
      >
        {props.children}
      </aside>
    </>
  );
};
