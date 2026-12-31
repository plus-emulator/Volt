import { Portal } from '@solidjs/web';
import type { Frame } from '../panel/frames.ts';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { PushButton } from '../push-button/push-button.tsx';

interface ConfirmationCardProps {
  readonly question: string;
  readonly frame?: Frame;
  readonly consequence: string;
  readonly confirmTitle: string;
  readonly canPlayOn?: boolean;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

export const ConfirmationCard = (props: ConfirmationCardProps) => {
  const readText = useWindowTexts();
  return (
    <Portal>
      <ModalCard
        title={props.question}
        frame={props.frame}
        text={props.consequence}
        canPlayOn={props.canPlayOn}
        onClose={props.onClose}
      >
        {(close) => (
          <>
            <LinkButton onPress={close}>{readText('generic.cancel')}</LinkButton>
            <PushButton
              onPress={() => {
                close();
                props.onConfirm();
              }}
            >
              {props.confirmTitle}
            </PushButton>
          </>
        )}
      </ModalCard>
    </Portal>
  );
};
