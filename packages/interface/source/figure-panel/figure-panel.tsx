import { Loading } from 'solid-js';
import type { FigureControls } from '../figure-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { FigureEditor } from './figure-editor.tsx';
import styles from './figure-panel.module.css';

interface FigurePanelProps {
  readonly controls: FigureControls;
  readonly rules: Promise<string>;
  readonly onClose: () => void;
}

export const FigurePanel = (props: FigurePanelProps) => (
  <Panel title="Change Your Looks" rules={{ place: [100, 30], isKeptInside: true }} onClose={props.onClose}>
    <div class={styles['figure']}>
      <Loading fallback={<p class={styles['notice']}>Loading your clothes…</p>}>
        <FigureEditor controls={props.controls} rules={props.rules} />
      </Loading>
    </div>
  </Panel>
);
