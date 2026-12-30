import { Portal } from '@solidjs/web';
import type { SnowstormRefusal } from '@volt/world';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface RefusalCardProps {
  readonly refusal: SnowstormRefusal;
  readonly onClose: () => void;
}

const REFUSAL_KEYS: Readonly<Record<SnowstormRefusal, WindowTextKey>> = {
  alreadyPlaying: 'snowwar.error.has_active_instance',
  noMatchesLeft: 'snowwar.error.no_free_games_left',
  failed: 'snowwar.error.generic',
};

export const RefusalCard = (props: RefusalCardProps) => {
  const readText = useWindowTexts();
  return (
    <Portal>
      <ModalCard look="alert" title="SnowStorm" text={readText(REFUSAL_KEYS[props.refusal])} onClose={props.onClose}>
        {(close) => <PushButton onPress={close}>{readText('generic.close')}</PushButton>}
      </ModalCard>
    </Portal>
  );
};
