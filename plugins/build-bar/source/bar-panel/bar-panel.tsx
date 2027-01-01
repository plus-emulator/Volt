import type { Element as SolidElement } from 'solid-js';
import { BarButton } from '../bar-button/bar-button.tsx';
import styles from './bar-panel.module.css';

interface BarPanelProps {
  readonly title: string;
  readonly closeLabel: string;
  readonly place: 'bar' | 'slot';
  readonly isWide?: boolean;
  readonly isBelow: boolean;
  readonly children: SolidElement;
  readonly onClose: () => void;
}

export const BarPanel = (props: BarPanelProps) => (
  <section
    class={styles['panel']}
    aria-label={props.title}
    data-place={props.place}
    data-wide={props.isWide ? '' : undefined}
    data-below={props.isBelow ? '' : undefined}
  >
    <div class={styles['head']}>
      <strong class={styles['title']}>{props.title}</strong>
      <BarButton label={props.closeLabel} mark="cross" onPress={props.onClose} />
    </div>
    {props.children}
  </section>
);
