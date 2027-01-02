import { createSignal, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import type { NewcomerControls } from '../newcomer-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { WelcomeBanner } from '../welcome-banner/welcome-banner.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './missed-gift-window.module.css';

interface MissedGiftWindowProps {
  readonly locateImage: (path: string) => string;
  readonly commands: Pick<NewcomerControls['commands'], 'answerMissedGifts' | 'putOffMissedGifts'>;
}

const OFFER_RULES: WindowRules = { size: [456, 220], place: 'center' };

export const MissedGiftWindow = (props: MissedGiftWindowProps) => {
  const readText = useWindowTexts();
  const [isRefusing, setIsRefusing] = createSignal(false);
  return (
    <>
      <Panel
        title={readText('notification.notification.nux.popup.title')}
        rules={OFFER_RULES}
        onClose={props.commands.putOffMissedGifts}
      >
        <div class={styles['offer']}>
          <WelcomeBanner picture={props.locateImage('nux/nux_cropped_frank.png')}>
            {readText('nux.offer.old.user.title')}
          </WelcomeBanner>
          <p class={styles['story']}>{readText('nux.offer.old.user.summary')}</p>
          <div class={styles['answers']}>
            <LinkButton onPress={() => setIsRefusing(true)}>{readText('nux.offer.old.user.button.skip')}</LinkButton>
            <PushButton isMainAction onPress={() => props.commands.answerMissedGifts('wanted')}>
              {readText('nux.offer.old.user.button.verify')}
            </PushButton>
          </div>
        </div>
      </Panel>
      <Show when={isRefusing()}>
        <ConfirmationCard
          question={readText('notification.notification.nux.popup.title')}
          consequence="You will not see this offer again."
          confirmTitle={readText('generic.ok')}
          onConfirm={() => props.commands.answerMissedGifts('never')}
          onClose={() => setIsRefusing(false)}
        />
      </Show>
    </>
  );
};
