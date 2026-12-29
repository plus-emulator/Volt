import type { Player } from '@volt/world';
import { createUniqueId, type Element as SolidElement } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PlayerFace } from '../player-face/player-face.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './me-menu.module.css';

interface MeMenuProps {
  readonly player: Player;
  readonly count: SolidElement;
  readonly children: (menuId: string) => SolidElement;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const MeMenu = (props: MeMenuProps) => {
  const menuId = createUniqueId();
  const openerId = createUniqueId();
  const countId = createUniqueId();
  const figure = followSource(props.player, ({ details }) => details?.figure ?? '');
  return (
    <>
      <button
        id={openerId}
        class={styles['opener']}
        style={{ 'anchor-name': `--${menuId}` }}
        type="button"
        title="Me"
        aria-label="Me"
        aria-labelledby={`${openerId} ${countId}`}
        popovertarget={menuId}
      >
        <span class={styles['portrait']}>
          <PlayerFace figure={figure()} loadPortrait={props.loadPortrait} />
        </span>
        <span id={countId} class={styles['count']}>
          {props.count}
        </span>
      </button>
      <div id={menuId} class={styles['menu']} style={{ 'position-anchor': `--${menuId}` }} popover="auto">
        {props.children(menuId)}
      </div>
    </>
  );
};
