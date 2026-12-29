import type { Player } from '@volt/world';
import { createUniqueId, type Element as SolidElement, Loading, Show, useContext } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PainterProvider } from '../painters.ts';
import { TurnedFigureImage } from '../turned-figure-image/turned-figure-image.tsx';
import styles from './me-menu.module.css';

const FRONT_DIRECTION = 3;

interface MeMenuProps {
  readonly player: Player;
  readonly count: SolidElement;
  readonly children: (menuId: string) => SolidElement;
  readonly onOpen: () => void;
}

export const MeMenu = (props: MeMenuProps) => {
  const { loadTurnedFigure } = useContext(PainterProvider);
  const menuId = createUniqueId();
  const openerId = createUniqueId();
  const countId = createUniqueId();
  const figure = followSource(props.player, ({ details }) => details?.figure);
  return (
    <>
      <button
        id={openerId}
        class={styles['opener']}
        style={{ 'anchor-name': `--${menuId}`, '--label-anchor': `--${menuId}` }}
        type="button"
        data-label="Me"
        aria-label="Me"
        aria-labelledby={`${openerId} ${countId}`}
        popovertarget={menuId}
      >
        <span class={styles['portrait']}>
          <Loading>
            <Show when={figure()}>
              {(ownFigure) => (
                <TurnedFigureImage
                  figure={ownFigure()}
                  direction={FRONT_DIRECTION}
                  loadTurnedFigure={loadTurnedFigure}
                />
              )}
            </Show>
          </Loading>
        </span>
        <span id={countId} class={styles['count']}>
          {props.count}
        </span>
      </button>
      <div
        id={menuId}
        class={styles['menu']}
        style={{ 'position-anchor': `--${menuId}` }}
        popover="auto"
        onToggle={({ newState }) => {
          if (newState === 'open') props.onOpen();
        }}
      >
        {props.children(menuId)}
      </div>
    </>
  );
};
