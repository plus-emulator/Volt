import type { Avatar, PetCondition } from '@volt/world';
import { Show } from 'solid-js';
import { followRiddenPet } from '../follow-ridden-pet.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface HorseCommandsProps {
  readonly horse: Avatar;
  readonly condition: PetCondition;
  readonly controls: RoomControls;
  readonly isOwn: boolean;
}

export const HorseCommands = (props: HorseCommandsProps) => {
  const { care } = props.controls.companions.commands;
  const readText = useWindowTexts();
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
              {readText('infostand.button.mount')}
            </PushButton>
          }
        >
          <PushButton onPress={() => care.dismount(horseId())}>{readText('infostand.button.dismount')}</PushButton>
        </Show>
      </Show>
      <Show when={props.isOwn}>
        <PushButton onPress={() => care.toggleRidingPolicy(horseId())}>
          {readText(
            props.condition.canEveryoneRide
              ? 'infostand.button.remove_riding_permission'
              : 'infostand.button.add_riding_permission',
          )}
        </PushButton>
        <Show when={props.condition.hasSaddle}>
          <PushButton isDisabled={props.horse.isRidden} onPress={() => care.takeOffSaddle(horseId())}>
            {readText('infostand.button.saddleoff')}
          </PushButton>
        </Show>
      </Show>
    </>
  );
};
