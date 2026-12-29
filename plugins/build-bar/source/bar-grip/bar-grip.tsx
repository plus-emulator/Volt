import type { BarOffset } from './bar-offset.ts';
import styles from './bar-grip.module.css';

interface BarGripProps {
  readonly offset: BarOffset;
  readonly title: string;
}

export const BarGrip = (props: BarGripProps) => (
  <div
    class={styles['grip']}
    title={props.title}
    onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
    onPointerMove={({ buttons, movementX, movementY }) => {
      if (buttons === 1) props.offset.move(movementX, movementY);
    }}
    onPointerUp={props.offset.keep}
    onDblClick={props.offset.forget}
  />
);
