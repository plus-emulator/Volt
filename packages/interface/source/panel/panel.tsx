import { createSignal, type Element as SolidElement } from 'solid-js';
import styles from './panel.module.css';

interface PanelProps {
  readonly title: string;
  readonly children: SolidElement;
  readonly onClose: () => void;
}

export const Panel = (props: PanelProps) => {
  const [offset, setOffset] = createSignal({ x: 0, y: 0 });

  const drag = ({ buttons, movementX, movementY }: PointerEvent): void => {
    if (buttons === 1) setOffset(({ x, y }) => ({ x: x + movementX, y: y + movementY }));
  };

  return (
    <section class={styles['panel']} aria-label={props.title} style={{ translate: `${offset().x}px ${offset().y}px` }}>
      <header
        class={styles['header']}
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={drag}
      >
        <h2 class={styles['title']}>{props.title}</h2>
        <button
          class={styles['close']}
          type="button"
          aria-label="Close"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => props.onClose()}
        >
          ×
        </button>
      </header>
      {props.children}
    </section>
  );
};
