import type { Player } from '@volt/world';
import { Loading, Show, useContext } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PainterProvider } from '../painters.ts';
import { TurnedFigureImage } from '../turned-figure-image/turned-figure-image.tsx';

interface OwnFigureProps {
  readonly player: Player;
  readonly direction: number;
}

export const OwnFigure = (props: OwnFigureProps) => {
  const { loadTurnedFigure } = useContext(PainterProvider);
  const figure = followSource(props.player, ({ details }) => details?.figure);
  return (
    <Loading>
      <Show when={figure()}>
        {(ownFigure) => (
          <TurnedFigureImage figure={ownFigure()} direction={props.direction} loadTurnedFigure={loadTurnedFigure} />
        )}
      </Show>
    </Loading>
  );
};
