import { useContext } from 'solid-js';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';

interface PlayerFaceProps {
  readonly figure: string;
}

export const PlayerFace = (props: PlayerFaceProps) => {
  const { loadPortrait } = useContext(PainterProvider);
  return (
    <LoadedImage
      source={props.figure}
      load={async (figure) => (await loadPortrait({ kind: 'player', figure }))?.face}
    />
  );
};
