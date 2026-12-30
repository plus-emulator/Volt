import { Portal } from '@solidjs/web';
import type { RewardTrack } from '@volt/world';
import { createEffect, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { PremiumBenefits } from './premium-benefits.tsx';
import styles from './premium-card.module.css';

interface PremiumCardProps {
  readonly track: RewardTrack;
  readonly controls: ProgressControls;
  readonly onClose: () => void;
}

const PREMIUM_RULES: WindowRules = { size: [390, 'auto'], place: 'center' };
const UNLOCK_DELAY = 500;

export const PremiumCard = (props: PremiumCardProps) => {
  const text = useWindowTexts();
  const { commands, locateImage, progress } = props.controls;
  const isWaiting = followSource(progress, ({ premiumTrackId }) => premiumTrackId !== undefined);
  const [isLocked, setIsLocked] = createSignal(false, { ownedWrite: true });
  createEffect(isWaiting, (waiting) => {
    if (waiting) {
      setIsLocked(true);
      return undefined;
    }
    const unlock = setTimeout(() => setIsLocked(false), UNLOCK_DELAY);
    return () => clearTimeout(unlock);
  });
  const offer = () => (props.track.hasPremium ? undefined : props.track.premiumOffer);
  const close = (): void => {
    if (!isLocked()) props.onClose();
  };
  return (
    <Show when={offer()}>
      {(shown) => (
        <Portal>
          <Panel
            title={text('reward_track.premium.confirm.title')}
            frame="track-purple"
            rules={PREMIUM_RULES}
            onClose={close}
          >
            <div class={styles['card']}>
              <PremiumBenefits track={props.track} offer={shown()} locateImage={locateImage} />
              <div class={styles['commands']}>
                <PushButton isDisabled={isLocked()} onPress={close}>
                  {text('reward_track.premium.confirm.cancel')}
                </PushButton>
                <PushButton isDisabled={isLocked()} isMainAction onPress={() => commands.buyPremium(props.track.id)}>
                  {text('reward_track.premium.confirm.buy')}
                </PushButton>
              </div>
            </div>
          </Panel>
        </Portal>
      )}
    </Show>
  );
};
