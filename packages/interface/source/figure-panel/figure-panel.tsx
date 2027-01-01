import type { Room } from '@volt/world';
import { Loading } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { EffectControls } from '../effect-controls.ts';
import type { FigureControls } from '../figure-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { FigureEditor } from './figure-editor.tsx';
import styles from './figure-panel.module.css';

export interface FigurePanelProps {
  readonly figure: FigureControls;
  readonly effects: EffectControls;
  readonly room: Room;
  readonly shop: Pick<CatalogueControls, 'links'>;
  readonly rules: Promise<string>;
  readonly onClose: () => void;
}

export const FigurePanel = (props: FigurePanelProps) => {
  const readText = useWindowTexts();
  const controls: FigureControls = {
    ...props.figure,
    effects: { controls: props.effects, room: props.room },
    links: props.shop.links,
  };
  return (
    <Panel
      title={readText('avatareditor.title')}
      rules={{ place: [100, 30], isKeptInside: true }}
      onClose={props.onClose}
    >
      <div class={styles['figure']}>
        <Loading fallback={<p class={styles['notice']}>{readText('generic.loading')}</p>}>
          <FigureEditor controls={controls} rules={props.rules} />
        </Loading>
      </div>
    </Panel>
  );
};
