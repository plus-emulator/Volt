import { createSignal, type Element as SolidElement, onSettled } from 'solid-js';
import styles from './dialog-card.module.css';

interface DialogCardProps {
  readonly title: string;
  readonly text: string;
  readonly field?: SolidElement;
  readonly children: (close: () => void) => SolidElement;
  readonly onClose: () => void;
}

export const DialogCard = (props: DialogCardProps) => {
  const [card, setCard] = createSignal<HTMLDialogElement | undefined>(undefined, { ownedWrite: true });
  onSettled(() => card()?.showModal());
  return (
    <dialog ref={setCard} class={styles['card']} aria-label={props.title} onClose={() => props.onClose()}>
      <h2 class={styles['title']}>{props.title}</h2>
      <p class={styles['text']}>{props.text}</p>
      {props.field}
      <div class={styles['commands']}>{props.children(() => card()?.close())}</div>
    </dialog>
  );
};
