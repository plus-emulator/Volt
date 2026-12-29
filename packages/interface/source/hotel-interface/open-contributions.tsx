import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { Contributions } from '../contributions.ts';
import { followSource } from '../follow-source.ts';

const ContributedPanels = lazy(() => import('../contributed-panels/contributed-panels.tsx'), {
  export: 'ContributedPanels',
});
const QuestionCard = lazy(() => import('../question-card/question-card.tsx'), { export: 'QuestionCard' });

interface OpenContributionsProps {
  readonly contributions: Contributions;
}

export const OpenContributions = (props: OpenContributionsProps) => {
  const panels = followSource(props.contributions.panels, ({ entries }) => entries);
  const firstQuestion = followSource(props.contributions.questions, ({ entries }) => entries[0]);
  return (
    <>
      <LoadedPanel when={panels().length > 0}>
        <ContributedPanels panels={panels()} />
      </LoadedPanel>
      <LoadedPanel when={firstQuestion()} isKeyed>
        {(question) => <QuestionCard question={question()} />}
      </LoadedPanel>
    </>
  );
};
