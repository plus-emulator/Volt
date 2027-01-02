import { lazy } from 'solid-js';
import type { CompetitionCardProps } from '../competition-card/competition-card.tsx';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const CompetitionCard = lazy(() => import('../competition-card/competition-card.tsx'), { export: 'CompetitionCard' });

export const OpenCompetition = (props: Pick<CompetitionCardProps, 'controls'>) => {
  const invitation = followSource(props.controls.campaigns.competition, (source) => source.invitation);
  return (
    <LoadedPanel when={invitation()}>
      {(shown) => <CompetitionCard invitation={shown()} controls={props.controls} />}
    </LoadedPanel>
  );
};
