import type { Player } from '@volt/world';
import { Loading, Show, useContext } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PainterProvider } from '../painters.ts';
import { TurnedFigureImage } from '../turned-figure-image/turned-figure-image.tsx';
import styles from './me-menu.module.css';

const FRONT_DIRECTION = 3;

export const OwnPortrait = (props: { readonly player: Player }) => {
  const { loadTurnedFigure } = useContext(PainterProvider);
  const figure = followSource(props.player, ({ details }) => details?.figure);
  return (
    <span class={styles['face']}>
      <span class={styles['portrait']}>
        <Loading>
          <Show when={figure()}>
            {(ownFigure) => (
              <TurnedFigureImage figure={ownFigure()} direction={FRONT_DIRECTION} loadTurnedFigure={loadTurnedFigure} />
            )}
          </Show>
        </Loading>
      </span>
    </span>
  );
};
