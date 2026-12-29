import { Show } from 'solid-js';
import { DialogCard } from '../dialog-card/dialog-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';

export interface AlertDescription {
  readonly title: string;
  readonly text: string;
  readonly link: { readonly url: string; readonly title: string } | undefined;
}

interface AlertCardProps {
  readonly description: AlertDescription;
  readonly onClose: () => void;
}

export const AlertCard = (props: AlertCardProps) => (
  <DialogCard title={props.description.title} text={props.description.text} onClose={props.onClose}>
    {(close) => (
      <>
        <Show when={props.description.link}>
          {(link) => (
            <a href={link().url} target="_blank" rel="noreferrer">
              {link().title}
            </a>
          )}
        </Show>
        <PushButton onPress={close}>Close</PushButton>
      </>
    )}
  </DialogCard>
);
