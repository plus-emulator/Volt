import { Match, Switch } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { ChestPageProps } from './chest-page-props.ts';
import styles from './chest-panel.module.css';
import { followStarter } from './follow-starter.ts';

interface WiredUpgradeProps extends ChestPageProps {
  readonly onUpgrade: () => void;
}

export const WiredUpgrade = (props: WiredUpgradeProps) => {
  const readText = useWindowTexts();
  const isStarter = followStarter(props);
  return (
    <Switch>
      <Match when={props.settings.isWired}>
        <p class={styles['text']}>Wired can use this chest while it is unlocked.</p>
      </Match>
      <Match when={isStarter()}>
        <p class={styles['text']}>{readText('wiredchests.upgrade.wired.error.reason.rookie_chest')}</p>
      </Match>
      <Match when={!isStarter()}>
        <ButtonRow>
          <ConfirmedButton
            title={readText('wiredchests.settings.wired.upgrade')}
            question={readText('wiredchests.upgrade.wired.info')}
            consequence="This is free, but it cannot be undone. Everyone who may change Wired in the room can then use the chest while it is unlocked."
            onConfirm={props.onUpgrade}
          />
        </ButtonRow>
      </Match>
    </Switch>
  );
};
