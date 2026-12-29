import { createSignal, onSettled, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './alert-card.module.css';

export interface AlertDescription {
  readonly title: string;
  readonly text: string;
  readonly link: { readonly url: string; readonly title: string } | undefined;
}

interface AlertCardProps {
  readonly description: AlertDescription;
  readonly onClose: () => void;
}

export const AlertCard = (props: AlertCardProps) => {
  const [card, setCard] = createSignal<HTMLDialogElement | undefined>(undefined, { ownedWrite: true });
  onSettled(() => card()?.showModal());
  return (
    <dialog ref={setCard} class={styles['card']} aria-label={props.description.title} onClose={() => props.onClose()}>
      <h2 class={styles['title']}>{props.description.title}</h2>
      <p class={styles['text']}>{props.description.text}</p>
      <div class={styles['commands']}>
        <Show when={props.description.link}>
          {(link) => (
            <a href={link().url} target="_blank" rel="noreferrer">
              {link().title}
            </a>
          )}
        </Show>
        <PushButton onPress={props.onClose}>Close</PushButton>
      </div>
    </dialog>
  );
};
