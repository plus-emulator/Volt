import { lazy, Show } from 'solid-js';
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
      <Show when={panels().length > 0}>
        <LoadedPanel>
          <ContributedPanels panels={panels()} />
        </LoadedPanel>
      </Show>
      <Show when={firstQuestion()} keyed>
        {(question) => (
          <LoadedPanel>
            <QuestionCard question={question} />
          </LoadedPanel>
        )}
      </Show>
    </>
  );
};
