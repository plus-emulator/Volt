import { onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import type { CampaignWidgetProps } from './campaign-widget-props.ts';

const METER_STEP = 20;

export const OnlineMeter = (props: Pick<CampaignWidgetProps, 'controls'>) => {
  const { campaigns, commands } = props.controls.campaigns;
  const goal = followSource(campaigns, (source) => source.onlineGoal);
  const findLevel = (): number => {
    const { playersNeeded = 0, playersOnline = 0, stage } = goal() ?? {};
    if (stage !== 'running') return 100;
    const percent = Math.min(100, (100 * playersOnline) / Math.max(1, playersNeeded));
    return Math.max(METER_STEP, Math.floor(percent / METER_STEP) * METER_STEP);
  };
  onSettled(commands.requestOnlineGoal);
  return (
    <Show when={goal()}>
      <HotelPicture url={props.controls.locateImage(`reception/challenge_meter_${findLevel()}.png`)} />
    </Show>
  );
};
