import { createMemo, Loading } from 'solid-js';
import type { CampaignControls } from '../campaign-controls.ts';

interface CompetitionNameProps {
  readonly code: string;
  readonly campaigns: CampaignControls;
}

export const CompetitionName = (props: CompetitionNameProps) => {
  const texts = createMemo(() => props.campaigns.loadTexts());
  return <Loading fallback={props.code}>{texts().read(`roomcompetition.${props.code}.name`) || props.code}</Loading>;
};
