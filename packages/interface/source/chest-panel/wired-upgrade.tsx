import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { SlotSection } from '../wired-form-window/slot-section.tsx';
import styles from './chest-panel.module.css';

interface WiredUpgradeProps {
  readonly isWired: boolean;
  readonly iconUrl: string;
  readonly onOpen: () => void;
}

export const WiredUpgrade = (props: WiredUpgradeProps) => {
  const readText = useWindowTexts();
  return (
    <SlotSection title={readText('wiredchests.settings.wired')}>
      <div class={styles['wired']}>
        <PushButton isDisabled={props.isWired} onPress={props.onOpen}>
          <img src={props.iconUrl} alt="" />
          {readText('wiredchests.settings.wired.upgrade')}
        </PushButton>
        <Show when={props.isWired}>
          <ArtIcon name="chest-done" title="✓" />
        </Show>
      </div>
    </SlotSection>
  );
};
