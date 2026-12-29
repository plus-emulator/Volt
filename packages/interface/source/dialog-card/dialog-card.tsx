import { createSignal, type Element as SolidElement, onSettled } from 'solid-js';
import styles from './dialog-card.module.css';

interface DialogCardProps {
  readonly title: string;
  readonly text: string;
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
      onClose={() => props.onClose()}
    >
      <h2 class={styles['title']}>{props.title}</h2>
      <p class={styles['text']}>{props.text}</p>
      {props.field?.(close)}
      <div class={styles['commands']}>{props.children(close)}</div>
    </dialog>
  );
};
