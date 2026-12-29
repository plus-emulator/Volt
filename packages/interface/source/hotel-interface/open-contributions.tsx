import { lazy, Loading, Show } from 'solid-js';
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
      <Loading>
        <Show when={panels().length > 0}>
          <ContributedPanels panels={panels()} />
        </Show>
      </Loading>
      <Loading>
        <Show when={firstQuestion()} keyed>
          {(question) => <QuestionCard question={question} />}
        </Show>
      </Loading>
    </>
  );
};
