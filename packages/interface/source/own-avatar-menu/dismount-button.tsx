import { Show } from 'solid-js';
import { followRiddenPet } from '../follow-ridden-pet.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface DismountButtonProps {
  readonly controls: Pick<HotelControls, 'companions' | 'player' | 'room'>;
}

export const DismountButton = (props: DismountButtonProps) => {
  const readText = useWindowTexts();
  const riddenPet = followRiddenPet(props.controls);
  return (
    <Show when={riddenPet()}>
      {(pet) => (
        <PushButton onPress={() => props.controls.companions.care.dismount(pet().accountId)}>
          {readText('infostand.button.dismount')}
        </PushButton>
      )}
    </Show>
  );
};
