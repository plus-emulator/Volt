import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './chest-header.module.css';
import type { ChestPageProps } from './chest-page-props.ts';
import type { ChestWindow } from './open-chest-window.tsx';

interface ChestHeaderProps extends ChestPageProps {
  readonly onOpen: (name: ChestWindow) => void;
}

export const ChestHeader = (props: ChestHeaderProps) => {
  const readText = useWindowTexts();
  return (
    <header class={styles['header']}>
      <p class={styles['description']}>
        {props.settings.description || readText('wiredchests.description_placeholder')}
      </p>
      <Show when={props.canInspect}>
        <div class={styles['buttons']}>
          <PushButton
            label={readText('tooltip.notification_settings')}
            isDisabled={!props.rights.canManage}
            onPress={() => props.onOpen('notices')}
          >
            <ArtIcon name="chest-notices" title="" />
          </PushButton>
          <PushButton
            label={readText('tooltip.settings')}
            isDisabled={!props.rights.canManage}
            onPress={() => props.onOpen('settings')}
          >
            <ArtIcon name="chest-settings" title="" />
          </PushButton>
        </div>
      </Show>
    </header>
  );
};
