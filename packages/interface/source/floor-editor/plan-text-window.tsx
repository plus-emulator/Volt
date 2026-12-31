import { type FloorPlan, LONGEST_FLOOR, writeHeightmap } from '@volt/world';
import { createSignal, untrack } from 'solid-js';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import scrollStyles from '../steady-scrollbar/steady-scrollbar.module.css';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './plan-text-window.module.css';

interface PlanTextWindowProps {
  readonly draftPlan: FloorPlan;
  readonly roomPlan: FloorPlan;
  readonly onSave: (planText: string) => void;
  readonly onClose: () => void;
}

const LONGEST_PLAN_TEXT = 2 * LONGEST_FLOOR * (LONGEST_FLOOR + 1);

const PLAN_TEXT_RULES: WindowRules = {
  size: [379, 374],
  place: 'center',
  margins: [30, 1, 1],
  resize: { width: [379], height: [374] },
};

export const PlanTextWindow = (props: PlanTextWindowProps) => {
  loadPanelArt('etched-field');
  const readText = useWindowTexts();
  const [planText, setPlanText] = createSignal(untrack(() => writeHeightmap(props.draftPlan)));
  return (
    <Panel title={readText('floor.plan.editor.import.export')} rules={PLAN_TEXT_RULES} onClose={props.onClose}>
      <div class={styles['exchange']}>
        <div class={[scrollStyles['steadyField'], styles['plan']]}>
          <LongTextField
            label={readText('floor.plan.editor.import.export')}
            text={planText()}
            longestText={LONGEST_PLAN_TEXT}
            onInput={setPlanText}
          />
        </div>
        <div class={styles['commands']}>
          <LookButton look="etched" onPress={() => setPlanText(writeHeightmap(props.roomPlan))}>
            {readText('floor.plan.editor.revert.to.last.received.map')}
          </LookButton>
          <LookButton look="etched" onPress={() => props.onSave(planText())}>
            {readText('floor.plan.editor.save')}
          </LookButton>
        </div>
      </div>
    </Panel>
  );
};
