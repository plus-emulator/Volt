import { Show } from 'solid-js';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';

interface StaffAlertProps {
  readonly text: string | undefined;
  readonly onClose: () => void;
}

export const StaffAlert = (props: StaffAlertProps) => (
  <Show when={props.text}>{(text) => <PlainAlert title="Alert" text={text()} onClose={props.onClose} />}</Show>
);
