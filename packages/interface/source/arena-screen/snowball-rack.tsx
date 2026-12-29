import { Repeat } from 'solid-js';
import styles from './snowball-rack.module.css';

interface SnowballRackProps {
  readonly count: number;
  readonly isMaking: boolean;
  readonly onHold: (isHeld: boolean) => void;
}

const PLACE_COUNT = 5;

export const SnowballRack = (props: SnowballRackProps) => {
  const describePlace = (position: number): string => {
    const place = PLACE_COUNT - 1 - position;
    if (place < props.count) return 'filled';
    return place === props.count && props.isMaking ? 'growing' : 'empty';
  };
  return (
    <div class={styles['rack']}>
      <div class={styles['places']} title={`${props.count} snowballs`} data-empty={props.count === 0 ? '' : undefined}>
        <Repeat count={PLACE_COUNT}>
          {(position) => <span class={styles['place']} data-content={describePlace(position)} />}
        </Repeat>
      </div>
      <button
        class={styles['make']}
        type="button"
        aria-label="Make snowballs"
        title="Hold to make snowballs"
        onPointerDown={() => props.onHold(true)}
        onPointerUp={() => props.onHold(false)}
        onPointerLeave={() => props.onHold(false)}
        onPointerCancel={() => props.onHold(false)}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={({ key, repeat }) => {
          if (key === ' ' && !repeat) props.onHold(true);
        }}
        onKeyUp={() => props.onHold(false)}
      />
    </div>
  );
};
