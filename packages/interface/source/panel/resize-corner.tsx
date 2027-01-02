import { followPointer, type Grip } from './follow-pointer.ts';
import styles from './panel.module.css';

export const ResizeCorner = (props: { readonly grip: Grip }) => {
  const pointer = followPointer(() => props.grip);
  return (
    <span
      class={styles['corner']}
      data-part="corner"
      aria-hidden="true"
      onPointerDown={pointer.onPointerDown}
      onPointerMove={pointer.onPointerMove}
      onLostPointerCapture={pointer.onLostPointerCapture}
    />
  );
};
