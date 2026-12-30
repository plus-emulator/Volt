import { createMemo, For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { readTextPieces } from '../linked-text/read-text-pieces.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-required-window.module.css';

interface ClubRequiredWindowProps {
  readonly action: 'join' | 'manage';
  readonly onJoinClub: () => void;
  readonly onClose: () => void;
}

const CLUB_REQUIRED_RULES: WindowRules = { size: [428, 215], margins: [33, 0, 3] };

export const ClubRequiredWindow = (props: ClubRequiredWindowProps) => {
  loadPanelArt('groups');
  const word = useWindowTexts();
  const pieces = createMemo(() => readTextPieces(word(`group.hcrequired.info.${props.action}`)));
  const join = (): void => {
    props.onJoinClub();
    props.onClose();
  };
  return (
    <Panel title={word('group.hcrequired.title')} rules={CLUB_REQUIRED_RULES} onClose={props.onClose}>
      <div class={styles['window']}>
        <div class={styles['banner']}>
          <ArtIcon name="group-club-logo" title="" />
          <p class={styles['text']}>
            <For each={pieces()}>
              {(piece) => (
                <Show when={piece.isBold} fallback={piece.text}>
                  <b>{piece.text}</b>
                </Show>
              )}
            </For>
          </p>
          <span class={styles['more']}>
            <LinkButton onPress={join}>{word('group.hcrequired.moreinfo')}</LinkButton>
          </span>
        </div>
        <span class={styles['cancel']}>
          <LinkButton onPress={props.onClose}>{word('generic.cancel')}</LinkButton>
        </span>
        <span class={styles['join']}>
          <PushButton onPress={join}>{word('group.hcrequired.join')}</PushButton>
        </span>
      </div>
    </Panel>
  );
};
