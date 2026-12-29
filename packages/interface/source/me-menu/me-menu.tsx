import type { Player } from '@volt/world';
import { createMemo, createUniqueId, type Element as SolidElement, Loading } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PaintedImage } from '../painted-image/painted-image.tsx';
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
  const figure = followSource(props.player, ({ details }) => details?.figure ?? '');
  const portrait = createMemo(() => props.loadPortrait({ kind: 'player', figure: figure() }));
  return (
    <>
      <button class={styles['opener']} type="button" title="Me" aria-label="Me" popovertarget={menuId}>
        <span class={styles['portrait']}>
          <Loading>
            <PaintedImage image={portrait()?.face} />
          </Loading>
        </span>
        <span class={styles['count']}>{props.count}</span>
      </button>
      <div id={menuId} class={styles['menu']} popover="auto">
        {props.children(menuId)}
      </div>
    </>
  );
};
