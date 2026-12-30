import { Portal } from '@solidjs/web';
import type { RewardTrack } from '@volt/world';
import { createSignal, onCleanup, Show } from 'solid-js';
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
  const { commands, locateImage } = props.controls;
  const [isLocked, setIsLocked] = createSignal(false);
  let unlock: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(unlock));
  const offer = () => (props.track.hasPremium ? undefined : props.track.premiumOffer);
  const close = (): void => {
    if (!isLocked()) props.onClose();
  };
  const buy = (): void => {
    setIsLocked(true);
    commands.buyPremium(props.track.id);
    unlock = setTimeout(() => setIsLocked(false), UNLOCK_DELAY);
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
                <PushButton isDisabled={isLocked()} isMainAction onPress={buy}>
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
