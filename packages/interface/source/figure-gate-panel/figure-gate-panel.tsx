import type { GateGender } from '@volt/world';
import { createMemo, createSignal, For, lazy, Loading, Show } from 'solid-js';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './figure-gate-panel.module.css';

const FigureEditor = lazy(() => import('../figure-panel/figure-editor.tsx'), { export: 'FigureEditor' });

const WEARERS: readonly { readonly gender: GateGender; readonly title: string }[] = [
  { gender: 'M', title: 'For boys' },
  { gender: 'F', title: 'For girls' },
];

export const FigureGatePanel = (props: LivePanelProps) => {
  const [gender, setGender] = createSignal<GateGender>('M');
  const figure = createMemo(() => props.controls.contents.openGateFigure(props.furnitureId, gender()));
  return (
    <Panel title="Clothes this gate gives" rules={{ isKeptInside: true }} onClose={props.onClose}>
      <div class={styles['wearers']}>
        <For each={WEARERS}>
          {(wearer) => (
            <PushButton isPressed={wearer.gender === gender()} onPress={() => setGender(wearer.gender)}>
              {wearer.title}
            </PushButton>
          )}
        </For>
      </div>
      <div class={styles['editor']}>
        <Loading on={gender()} fallback={<p>Loading the clothes…</p>}>
          <Show when={figure()} keyed>
            {(controls) => {
              const rules = controls.loadFigureRules();
              return <FigureEditor controls={controls} rules={rules} />;
            }}
          </Show>
        </Loading>
      </div>
    </Panel>
  );
};
