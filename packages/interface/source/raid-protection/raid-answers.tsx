import { Portal } from '@solidjs/web';
import { Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { RaidDraft } from './create-raid-draft.ts';

export const RaidAnswers = (props: { readonly form: RaidDraft }) => {
  const readText = useWindowTexts();
  const question = () =>
    props.form.report()?.isRaidActive
      ? 'raid.protection.settings.confirm.active'
      : 'raid.protection.settings.confirm.inactive';
  return (
    <>
      <Show when={props.form.confirmation.stage() === 'confirming'}>
        <ConfirmationCard
          question={readText('raid.protection.settings.confirm.title')}
          consequence={readText(question())}
          confirmTitle={readText('generic.ok')}
          onConfirm={props.form.confirm}
          onClose={props.form.confirmation.cancel}
        />
      </Show>
      <Show when={props.form.confirmation.notice()}>
        {(notice) => (
          <Portal>
            <ModalCard
              title={readText('raid.protection.settings.title')}
              text={notice()}
              onClose={props.form.confirmation.cancel}
            >
              {(close) => <PushButton onPress={close}>{readText('generic.ok')}</PushButton>}
            </ModalCard>
          </Portal>
        )}
      </Show>
    </>
  );
};
