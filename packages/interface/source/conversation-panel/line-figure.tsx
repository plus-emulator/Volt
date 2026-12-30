import { Loading, useContext } from 'solid-js';
import { PainterProvider } from '../painters.ts';
import { TurnedFigureImage } from '../turned-figure-image/turned-figure-image.tsx';

interface LineFigureProps {
  readonly figure: string;
  readonly isOwn: boolean;
}

const OWN_DIRECTION = 2;
const FRIEND_DIRECTION = 4;

export const LineFigure = (props: LineFigureProps) => {
  const { loadTurnedFigure } = useContext(PainterProvider);
  return (
    <Loading>
      <TurnedFigureImage
        figure={props.figure}
        direction={props.isOwn ? OWN_DIRECTION : FRIEND_DIRECTION}
        loadTurnedFigure={loadTurnedFigure}
      />
    </Loading>
  );
};
