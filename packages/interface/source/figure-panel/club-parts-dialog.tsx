import { Portal } from '@solidjs/web';
import { Show } from 'solid-js';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';

interface ClubPartsDialogProps {
  readonly onStrip: () => void;
  readonly onOpenClubPage: (() => void) | undefined;
  readonly onClose: () => void;
}

export const ClubPartsDialog = (props: ClubPartsDialogProps) => (
  <Portal>
    <ModalCard
      title="Club clothes"
      text="Some of these clothes or colours are for club members only. Press OK to take them off."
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
            OK
          </PushButton>
          <Show when={props.onOpenClubPage}>
            {(openClubPage) => (
              <PushButton
                onPress={() => {
                  close();
                  openClubPage()();
                }}
              >
                About the club
              </PushButton>
            )}
          </Show>
        </>
      )}
    </ModalCard>
  </Portal>
);
