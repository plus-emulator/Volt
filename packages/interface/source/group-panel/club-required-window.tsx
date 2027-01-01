import { createMemo, For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CLUB_PAGE_LINK } from '../club-controls.ts';
import type { HotelControls } from '../hotel-interface/hotel-interface.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { readTextPieces } from '../linked-text/read-text-pieces.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-required-window.module.css';

interface ClubRequiredWindowProps {
  readonly action: 'join' | 'manage';
  readonly controls: HotelControls;
}

const CLUB_REQUIRED_RULES: WindowRules = { size: [428, 215], place: 'center', margins: [33, 0, 3] };

export const ClubRequiredWindow = (props: ClubRequiredWindowProps) => {
  loadPanelArt('groups');
  const readText = useWindowTexts();
  const pieces = createMemo(() => readTextPieces(readText(`group.hcrequired.info.${props.action}`)));
  const close = (): void => props.controls.groups.openGroup.needClub();
  const join = (): void => {
    props.controls.shop.links.follow(`catalog/open/${CLUB_PAGE_LINK}`);
    close();
  };
  return (
    <Panel title={readText('group.hcrequired.title')} rules={CLUB_REQUIRED_RULES} onClose={close}>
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
            <LinkButton onPress={join}>{readText('group.hcrequired.moreinfo')}</LinkButton>
          </span>
        </div>
        <span class={styles['cancel']}>
          <LinkButton onPress={close}>{readText('generic.cancel')}</LinkButton>
        </span>
        <span class={styles['join']}>
          <LookButton look="thick" onPress={join}>
            {readText('group.hcrequired.join')}
          </LookButton>
        </span>
      </div>
    </Panel>
  );
};
