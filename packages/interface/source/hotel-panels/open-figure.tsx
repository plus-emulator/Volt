import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { FigureControls } from '../figure-controls.ts';

const FigurePanel = lazy(() => import('../figure-panel/figure-panel.tsx'), { export: 'FigurePanel' });

interface OpenFigureProps {
  readonly controls: FigureControls;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export const OpenFigure = (props: OpenFigureProps) => (
  <LoadedPanel>
    <Show when={props.isOpen}>
      <FigurePanel controls={props.controls} onClose={props.onClose} />
    </Show>
  </LoadedPanel>
);
