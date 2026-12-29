import type { Avatar, PetCondition } from '@volt/world';
import { Show } from 'solid-js';
import { followRiddenPet } from '../follow-ridden-pet.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';

interface HorseCommandsProps {
  readonly horse: Avatar;
  readonly condition: PetCondition;
  readonly controls: RoomControls;
  readonly isOwn: boolean;
}

export const HorseCommands = (props: HorseCommandsProps) => {
  const { care } = props.controls.companions.commands;
  const riddenPet = followRiddenPet(props.controls);
  const horseId = () => props.horse.accountId;
  const canRide = () => (props.isOwn || props.condition.canEveryoneRide) && !props.horse.isRidden;
  return (
    <>
      <Show when={props.condition.hasSaddle}>
        <Show
          when={riddenPet()?.accountId === horseId()}
          fallback={
            <PushButton isDisabled={!canRide()} onPress={() => care.mount(horseId())}>
              Ride
            </PushButton>
          }
        >
          <PushButton onPress={() => care.dismount(horseId())}>Dismount</PushButton>
        </Show>
      </Show>
      <Show when={props.isOwn}>
        <PushButton onPress={() => care.toggleRidingPolicy(horseId())}>
          {props.condition.canEveryoneRide ? 'Allow only owner to ride' : 'Allow anyone to ride'}
        </PushButton>
        <Show when={props.condition.hasSaddle}>
          <PushButton isDisabled={props.horse.isRidden} onPress={() => care.takeOffSaddle(horseId())}>
            Remove Saddle
          </PushButton>
        </Show>
      </Show>
    </>
  );
};
