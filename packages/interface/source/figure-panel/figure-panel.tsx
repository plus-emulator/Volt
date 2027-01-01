import { Loading } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { FigureEditor } from './figure-editor.tsx';
import styles from './figure-panel.module.css';

interface FigurePanelProps {
  readonly controls: Pick<HotelControls, 'effects' | 'figure' | 'links' | 'room'>;
  readonly rules: Promise<string>;
  readonly onClose: () => void;
}

export const FigurePanel = (props: FigurePanelProps) => {
  const readText = useWindowTexts();
  return (
    <Panel
      title={readText('avatareditor.title')}
      rules={{ place: [100, 30], isKeptInside: true }}
      onClose={props.onClose}
    >
      <div class={styles['figure']}>
        <Loading fallback={<p class={styles['notice']}>{readText('generic.loading')}</p>}>
          <FigureEditor controls={props.controls.figure} hotel={props.controls} rules={props.rules} />
        </Loading>
      </div>
    </Panel>
  );
};
