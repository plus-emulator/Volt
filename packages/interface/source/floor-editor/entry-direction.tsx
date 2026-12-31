import type { FloorPlanDraft } from '@volt/world';
import { Loading, useContext } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PainterProvider } from '../painters.ts';
import { TurnedFigureImage } from '../turned-figure-image/turned-figure-image.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './floor-editor.module.css';

interface EntryDirectionProps extends Pick<FloorPlanDraft, 'entryTile'> {
  readonly onChange: (entryTile: FloorPlanDraft['entryTile']) => void;
}

const GHOST_FIGURE = 'hr-893-45.hd-180-2.ch-210-66.lg-270-82.sh-300-91.wa-2007';
const ROTATIONS = 8;
const ROTATION_TITLES = [
  'Up and right',
  'Right',
  'Down and right',
  'Down',
  'Down and left',
  'Left',
  'Up and left',
  'Up',
];

export const EntryDirection = (props: EntryDirectionProps) => {
  const { loadTurnedFigure } = useContext(PainterProvider);
  const text = useWindowTexts();
  const turn = (step: number): void =>
    props.onChange({ ...props.entryTile, rotation: (props.entryTile.rotation + step + ROTATIONS) % ROTATIONS });
  return (
    <div class={styles['direction']}>
      <span>{text('floor.plan.editor.enter.direction')}</span>
      <button class={styles['turn']} type="button" aria-label="Turn left" onClick={() => turn(1)}>
        <ArtIcon name="arrow-left" title="←" />
      </button>
      <output class={styles['ghost']} aria-label={ROTATION_TITLES[props.entryTile.rotation]}>
        <Loading>
          <TurnedFigureImage
            figure={GHOST_FIGURE}
            direction={props.entryTile.rotation}
            loadTurnedFigure={loadTurnedFigure}
          />
        </Loading>
      </output>
      <button class={styles['turn']} type="button" aria-label="Turn right" onClick={() => turn(-1)}>
        <ArtIcon name="arrow-right" title="→" />
      </button>
    </div>
  );
};
