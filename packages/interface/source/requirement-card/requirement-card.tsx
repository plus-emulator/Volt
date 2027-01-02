import type { Requirement } from '@volt/world';
import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { RespectRefusal } from './respect-refusal.tsx';
import { HopperRefusal } from './hopper-refusal.tsx';

interface RequirementCardProps {
  readonly requirement: Requirement;
  readonly controls: Pick<HotelControls, 'effects' | 'links' | 'locateImage'>;
  readonly onClose: () => void;
}

const findRespectReason = (requirement: Requirement): 'audience' | 'stage' | undefined =>
  requirement === 'audience' || requirement === 'stage' ? requirement : undefined;

const findHopperReason = (requirement: Requirement) =>
  requirement === 'audience' || requirement === 'stage' ? undefined : requirement;

export const RequirementCard = (props: RequirementCardProps) => (
  <>
    <Show when={findRespectReason(props.requirement)}>
      {(reason) => (
        <RespectRefusal reason={reason()} locateImage={props.controls.locateImage} onClose={props.onClose} />
      )}
    </Show>
    <Show when={findHopperReason(props.requirement)}>
      {(missing) => <HopperRefusal missing={missing()} controls={props.controls} onClose={props.onClose} />}
    </Show>
  </>
);
