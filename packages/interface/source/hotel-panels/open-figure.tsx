import { lazy, Loading, Show } from 'solid-js';
import type { FigureControls } from '../figure-controls.ts';

const FigurePanel = lazy(() => import('../figure-panel/figure-panel.tsx'), { export: 'FigurePanel' });

interface OpenFigureProps {
  readonly controls: FigureControls;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export const OpenFigure = (props: OpenFigureProps) => (
  <Loading>
    <Show when={props.isOpen}>
      <FigurePanel controls={props.controls} onClose={props.onClose} />
    </Show>
  </Loading>
);
