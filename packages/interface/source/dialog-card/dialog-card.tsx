import { createSignal, type Element as SolidElement, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './dialog-card.module.css';

interface DialogCardProps {
  readonly title: string;
  readonly text: string;
  readonly picture?: string;
  readonly field?: (close: () => void) => SolidElement;
  readonly children: (close: () => void) => SolidElement;
  readonly isLocked?: boolean;
  readonly onClose: () => void;
}

export const DialogCard = (props: DialogCardProps) => {
  const [card, setCard] = createSignal<HTMLDialogElement | undefined>(undefined, { ownedWrite: true });
  const close = (): void => card()?.close();
  onSettled(() => card()?.showModal());
  return (
    <dialog
      ref={setCard}
      class={styles['card']}
      aria-label={props.title}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && props.isLocked) event.preventDefault();
      }}
      onCancel={(event) => {
        if (props.isLocked) event.preventDefault();
      }}
      onClose={() => props.onClose()}
    >
      <h2 class={styles['title']}>{props.title}</h2>
      <Show when={props.picture}>{(name) => <ArtIcon name={name()} title="" />}</Show>
      <p class={styles['text']}>{props.text}</p>
      {props.field?.(close)}
      <div class={styles['commands']}>{props.children(close)}</div>
    </dialog>
  );
};
