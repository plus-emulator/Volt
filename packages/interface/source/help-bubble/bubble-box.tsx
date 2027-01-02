import { createSignal, type Element as SolidElement, onSettled } from 'solid-js';
import { isNarrowPage } from '../is-phone.ts';
import { loadPanelArt } from '../panel-art.ts';
import styles from './help-bubble.module.css';

interface BubbleBoxProps {
  readonly id?: string;
  readonly isOpenAtFirst?: boolean | undefined;
  readonly isReplaced?: boolean | undefined;
  readonly children: SolidElement;
  readonly onClose?: () => void;
}

const findClosing = () => (isNarrowPage() ? 'auto' : 'manual');

export const BubbleBox = (props: BubbleBoxProps) => {
  loadPanelArt('help-bubble');
  const [bubble, setBubble] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  onSettled(() => {
    if (props.isOpenAtFirst) bubble()?.showPopover();
  });
  return (
    <aside
      ref={setBubble}
      id={props.id}
      class={styles['bubble']}
      popover={findClosing()}
      data-replaced={props.isReplaced ? '' : undefined}
      onToggle={(event) => {
        if (event.newState === 'closed') props.onClose?.();
      }}
    >
      {props.children}
    </aside>
  );
};
