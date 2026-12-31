import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './navigator-alert.module.css';

interface NavigatorAlertProps {
  readonly title: string;
  readonly text: string;
  readonly clubLine?: string | undefined;
  readonly onOpenClub?: () => void;
  readonly onClose: () => void;
}

const ALERT_RULES: WindowRules = { size: ['auto', 157], place: 'center' };
const CLUB_RULES: WindowRules = { size: ['auto', 182], place: 'center' };

export const NavigatorAlert = (props: NavigatorAlertProps) => {
  loadPanelArt('navigator');
  const readText = useWindowTexts();
  return (
    <div class={styles['place']} data-has-club-line={props.clubLine ? '' : undefined}>
      <Panel title={props.title} rules={props.clubLine ? CLUB_RULES : ALERT_RULES} onClose={props.onClose}>
        <div class={styles['alert']} role="alert">
          <p class={styles['text']}>{props.text}</p>
          <Show when={props.clubLine}>
            <button
              class={styles['club']}
              type="button"
              onClick={() => {
                props.onClose();
                props.onOpenClub?.();
              }}
            >
              <ArtIcon name="room-limit-club" title="" />
              <span class={styles['clubText']}>{props.clubLine}</span>
            </button>
          </Show>
          <div class={styles['answer']}>
            <PushButton onPress={props.onClose}>{readText('generic.ok')}</PushButton>
          </div>
        </div>
      </Panel>
    </div>
  );
};
