import { For } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './position-grid.module.css';

interface PositionGridProps {
  readonly position: number;
  readonly onChoose: (position: number) => void;
}

const POSITION_TITLES = [
  'Top left',
  'Top',
  'Top right',
  'Left',
  'Centre',
  'Right',
  'Bottom left',
  'Bottom',
  'Bottom right',
];

export const PositionGrid = (props: PositionGridProps) => {
  const readText = useWindowTexts();
  return (
    <fieldset class={styles['positions']} aria-label={readText('group.edit.badge.position')}>
      <For each={POSITION_TITLES}>
        {(title, position) => (
          <button
            class={styles['position']}
            type="button"
            title={title}
            aria-label={title}
            aria-pressed={props.position === position() ? 'true' : 'false'}
            onClick={() => props.onChoose(position())}
          />
        )}
      </For>
    </fieldset>
  );
};
