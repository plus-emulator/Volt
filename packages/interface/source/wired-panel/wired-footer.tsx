import { createSignal, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { findDanger } from './find-danger.ts';
import look from './midnight-look.module.css';
import type { WiredForm } from './wired-form.ts';

interface WiredFooterProps {
  readonly form: WiredForm;
  readonly canChange: boolean;
  readonly onSave: () => void;
  readonly onClose: () => void;
}

export const WiredFooter = (props: WiredFooterProps) => {
  const [isAsking, setIsAsking] = createSignal(false);
  const save = (): void => {
    if (findDanger(props.form)) setIsAsking(true);
    else props.onSave();
  };
  return (
    <footer class={look['footer']}>
      <PushButton isDisabled={!props.canChange} onPress={save}>
        {props.form.text('wiredfurni.ready')}
      </PushButton>
      <PushButton onPress={props.onClose}>{props.form.text('generic.cancel')}</PushButton>
      <Show when={isAsking() && findDanger(props.form)}>
        {(danger) => (
          <ConfirmationCard
            question={props.form.text(danger().title)}
            consequence={props.form.text(danger().body)}
            confirmTitle={props.form.text('wiredfurni.ready')}
            onConfirm={props.onSave}
            onClose={() => setIsAsking(false)}
          />
        )}
      </Show>
    </footer>
  );
};
