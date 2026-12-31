import { changeWallHeight, type FloorPlan } from '@volt/world';
import { createMemo } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './floor-editor.module.css';

interface WallHeightFieldProps {
  readonly plan: FloorPlan;
  readonly onChange: (plan: FloorPlan) => void;
}

const HIGHEST_WALL = 15;
const NO_FIXED_WALL_HEIGHT = -1;

export const WallHeightField = (props: WallHeightFieldProps) => {
  const text = useWindowTexts();
  const isFixed = () => props.plan.fixedWallHeight !== NO_FIXED_WALL_HEIGHT;
  const lastHeight = createMemo<number>((previous = 0) => (isFixed() ? props.plan.fixedWallHeight : previous));
  const changeWall = (height: number): void => props.onChange(changeWallHeight(props.plan, height));
  return (
    <div class={styles['wall']} data-fixed={isFixed() ? '' : undefined}>
      <CheckField
        title={text('floor.editor.wall.height')}
        isChecked={isFixed()}
        onChange={(isChosen) => changeWall(isChosen ? lastHeight() : NO_FIXED_WALL_HEIGHT)}
      />
      <b>{lastHeight() + 1}</b>
      <input
        class={styles['slider']}
        type="range"
        aria-label={text('floor.editor.wall.height')}
        min="0"
        max={HIGHEST_WALL}
        value={lastHeight()}
        disabled={!isFixed()}
        onInput={(event) => changeWall(event.currentTarget.valueAsNumber)}
      />
    </div>
  );
};
