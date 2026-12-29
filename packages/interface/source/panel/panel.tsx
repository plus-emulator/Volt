import { createSignal, type Element as SolidElement } from 'solid-js';
import styles from './panel.module.css';

interface PanelProps {
  readonly title: string;
  readonly children: SolidElement;
  readonly isSeeThrough?: boolean;
  readonly art?: string;
  readonly onClose: () => void;
}

let highestLayer = 0;

const claimHighestLayer = (): number => {
  highestLayer += 1;
  return highestLayer;
};

export const Panel = (props: PanelProps) => {
  const [offset, setOffset] = createSignal({ x: 0, y: 0 });
  const [layer, setLayer] = createSignal(claimHighestLayer());
  const raise = (): void => {
    setLayer(claimHighestLayer());
  };

  const drag = ({ buttons, movementX, movementY }: PointerEvent): void => {
    if (buttons === 1) setOffset(({ x, y }) => ({ x: x + movementX, y: y + movementY }));
  };

  return (
    <section
      class={styles['panel']}
      aria-label={props.title}
      data-see-through={props.isSeeThrough ? '' : undefined}
      data-art={props.art}
      style={{
        '--shift-x': `${offset().x}px`,
        '--shift-y': `${offset().y}px`,
        'z-index': layer(),
        ...(props.art && {
          '--panel-art': `var(--icon-${props.art})`,
          '--panel-art-close': `var(--icon-${props.art}-close)`,
        }),
      }}
      onPointerDown={raise}
      onFocusIn={raise}
    >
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
          <span class={styles['cross']}>×</span>
        </button>
      </header>
      {props.children}
    </section>
  );
};
