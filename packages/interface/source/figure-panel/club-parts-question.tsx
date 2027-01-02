import { Portal } from '@solidjs/web';
import { Show } from 'solid-js';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface ClubPartsQuestionProps {
  readonly onStrip: () => void;
  readonly onOpenClubPage: (() => void) | undefined;
  readonly onClose: () => void;
}

export const ClubPartsQuestion = (props: ClubPartsQuestionProps) => {
  const readText = useWindowTexts();
  return (
    <Portal>
      <ModalCard
        title={readText('avatareditor.invalidclubitems.title')}
        text={readText('avatareditor.invalidclubitems.description')}
        look="choice"
        onClose={props.onClose}
      >
        {(close) => (
          <>
            <PushButton
              onPress={() => {
                close();
                props.onStrip();
              }}
            >
              {readText('generic.ok')}
            </PushButton>
            <Show when={props.onOpenClubPage}>
              {(openClubPage) => (
                <PushButton
                  onPress={() => {
                    close();
                    openClubPage()();
                  }}
                >
                  {readText('avatareditor.invalidclubitems.moreinfo')}
                </PushButton>
              )}
            </Show>
          </>
        )}
      </ModalCard>
    </Portal>
  );
};
