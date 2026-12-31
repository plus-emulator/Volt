import { Show } from 'solid-js';
import { BreedingQuestion } from '../breeding-question/breeding-question.tsx';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import type { RoomControls } from '../room-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

export const BreedingRequests = (props: { readonly controls: RoomControls }) => {
  const { companions, room } = props.controls;
  const { breeding, care } = companions;
  const readText = useWindowTexts();
  const content = followSource(breeding, (source) => source.content);
  loadPanelArt('companions');
  return (
    <>
      <Show when={content().request} keyed>
        {(pair) => (
          <BreedingQuestion
            isRequest
            pair={pair}
            room={room}
            onRefuse={() => care.cancelBreeding(pair)}
            onConsent={() => care.acceptBreeding(pair)}
          />
        )}
      </Show>
      <Show when={content().awaited} keyed>
        {(pair) => (
          <ConfirmationCard
            canPlayOn
            question={readText('breedpets.confirmation.notification.title')}
            consequence={readText('breedpets.confirmation.notification.text')}
            confirmTitle={readText('generic.ok')}
            onConfirm={() => breeding.show({ awaited: undefined })}
            onClose={() => care.cancelBreeding(pair)}
          />
        )}
      </Show>
      <Show when={content().isCancelled}>
        <PlainAlert
          title={readText('breedpets.cancel.notification.title')}
          text={readText('breedpets.cancel.notification.text')}
          onClose={() => breeding.show({ isCancelled: false })}
        />
      </Show>
    </>
  );
};
