import type { GateGender } from '@volt/world';
import { createMemo, createSignal, lazy, Loading, Show } from 'solid-js';
import type { FigureControls } from '../figure-controls.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './figure-gate-panel.module.css';
import { GenderQuestion } from './gender-question.tsx';

const FigureEditor = lazy(() => import('../figure-panel/figure-editor.tsx'), { export: 'FigureEditor' });

interface GateEditorProps {
  readonly figure: FigureControls;
  readonly onClose: () => void;
}

const GateEditor = (props: GateEditorProps) => {
  const readText = useWindowTexts();
  return (
    <Panel
      title={readText('widget.furni.clothingchange.editor.title')}
      rules={{ place: [100, 30], isKeptInside: true }}
      onClose={props.onClose}
    >
      <div class={styles['editor']}>
        <Loading fallback={<p class={styles['notice']}>{readText('generic.loading')}</p>}>
          <FigureEditor controls={props.figure} rules={props.figure.loadFigureRules()} />
        </Loading>
      </div>
    </Panel>
  );
};

export const FigureGatePanel = (props: FurniturePanelProps<'contents'>) => {
  const [choice, setChoice] = createSignal<{ readonly furnitureId: number; readonly gender: GateGender }>();
  const figure = createMemo(() => {
    const chosen = choice();
    if (chosen?.furnitureId !== props.furnitureId) return undefined;
    return props.controls.contents.openGateFigure(chosen.furnitureId, chosen.gender, props.onClose);
  });
  return (
    <Show
      when={figure()}
      keyed
      fallback={
        <GenderQuestion
          onChoose={(gender) => setChoice({ furnitureId: props.furnitureId, gender })}
          onClose={props.onClose}
        />
      }
    >
      {(controls) => <GateEditor figure={controls} onClose={props.onClose} />}
    </Show>
  );
};
