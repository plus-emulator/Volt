import { changeWallHeight, type FloorPlan } from '@volt/world';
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
  const wallHeight = () => props.plan.fixedWallHeight;
  const changeWall = (height: number): void => props.onChange(changeWallHeight(props.plan, height));
  return (
    <div class={styles['wall']}>
      <label>
        <input
          type="checkbox"
          checked={wallHeight() !== NO_FIXED_WALL_HEIGHT}
          onChange={(event) => changeWall(event.currentTarget.checked ? 0 : NO_FIXED_WALL_HEIGHT)}
        />
        {text('floor.editor.wall.height')}
      </label>
      <b>{Math.max(0, wallHeight()) + 1}</b>
      <input
        type="range"
        aria-label={text('floor.editor.wall.height')}
        min="0"
        max={HIGHEST_WALL}
        value={Math.max(0, wallHeight())}
        disabled={wallHeight() === NO_FIXED_WALL_HEIGHT}
        onInput={(event) => changeWall(event.currentTarget.valueAsNumber)}
      />
    </div>
  );
};
