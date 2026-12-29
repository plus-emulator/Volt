import { createSignal, Match, Switch } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { ChestPageProps } from './chest-page-props.ts';
import styles from './chest-panel.module.css';
import { followStarter } from './follow-starter.ts';

interface WiredUpgradeProps extends ChestPageProps {
  readonly onUpgrade: () => void;
}

export const WiredUpgrade = (props: WiredUpgradeProps) => {
  const isStarter = followStarter(props);
  const [isAsking, setIsAsking] = createSignal(false);
  return (
    <Switch>
      <Match when={props.settings.isWired}>
        <p class={styles['text']}>Wired can use this chest while it is unlocked.</p>
      </Match>
      <Match when={isStarter()}>
        <p class={styles['text']}>Wired cannot use a starter chest.</p>
      </Match>
      <Match when={isAsking()}>
        <p class={styles['text']}>
          This is free, but it cannot be undone. Everyone who may change Wired in the room can then use the chest while
          it is unlocked.
        </p>
        <ButtonRow>
          <PushButton onPress={() => setIsAsking(false)}>Cancel</PushButton>
          <PushButton isMainAction onPress={props.onUpgrade}>
            Make it a Wired chest
          </PushButton>
        </ButtonRow>
      </Match>
      <Match when={!isAsking()}>
        <ButtonRow>
          <PushButton onPress={() => setIsAsking(true)}>Use it with Wired</PushButton>
        </ButtonRow>
      </Match>
    </Switch>
  );
};
