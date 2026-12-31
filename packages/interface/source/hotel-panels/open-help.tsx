import type { Player } from '@volt/world';
import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import { OpenPanel } from './open-panel.tsx';
import type { PanelToggles } from './panel-names.ts';

const LicensesPanel = lazy(() => import('../licenses-panel/licenses-panel.tsx'), { export: 'LicensesPanel' });
const HabboWay = lazy(() => import('../help-booklet/habbo-way.tsx'), { export: 'HabboWay' });
const OwnReportsWindow = lazy(() => import('../own-reports/own-reports-window.tsx'), { export: 'OwnReportsWindow' });
const QuizPanel = lazy(() => import('../quiz-panel/quiz-panel.tsx'), { export: 'QuizPanel' });
const SafetyBooklet = lazy(() => import('../help-booklet/safety-booklet.tsx'), { export: 'SafetyBooklet' });
const SafetyPanel = lazy(() => import('../safety-panel/safety-panel.tsx'), { export: 'SafetyPanel' });

interface OpenHelpProps extends PanelToggles {
  readonly player: Player;
  readonly safety: SafetyControls;
}

export const OpenHelp = (props: OpenHelpProps) => {
  const quiz = followSource(props.safety.quizzes, ({ started }) => started);
  return (
    <>
      <OpenPanel opening={props.openPanels.get('safety')}>
        <SafetyPanel
          controls={props.safety}
          player={props.player}
          onOpen={(name) => {
            props.onToggle('safety');
            if (!props.openPanels.has(name)) props.onToggle(name);
          }}
          onClose={() => props.onToggle('safety')}
        />
      </OpenPanel>
      <OpenPanel opening={props.openPanels.get('safety-booklet')}>
        <SafetyBooklet controls={props.safety} onClose={() => props.onToggle('safety-booklet')} />
      </OpenPanel>
      <OpenPanel opening={props.openPanels.get('habbo-way')}>
        <HabboWay controls={props.safety} onClose={() => props.onToggle('habbo-way')} />
      </OpenPanel>
      <OpenPanel opening={props.openPanels.get('own-reports')}>
        <OwnReportsWindow controls={props.safety} onClose={() => props.onToggle('own-reports')} />
      </OpenPanel>
      <LoadedPanel when={quiz()} isKeyed>
        {(started) => <QuizPanel quiz={started()} controls={props.safety} />}
      </LoadedPanel>
      <OpenPanel opening={props.openPanels.get('licenses')}>
        <LicensesPanel loadLicenses={props.safety.loadLicenses} onClose={() => props.onToggle('licenses')} />
      </OpenPanel>
    </>
  );
};
