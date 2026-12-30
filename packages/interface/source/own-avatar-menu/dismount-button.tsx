import { Show } from 'solid-js';
import type { PetCare } from '../companion-controls.ts';
import { followRiddenPet } from '../follow-ridden-pet.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface DismountButtonProps {
  readonly people: PeopleControls;
  readonly care: PetCare;
}

export const DismountButton = (props: DismountButtonProps) => {
  const readText = useWindowTexts();
  const riddenPet = followRiddenPet(props.people);
  return (
    <Show when={riddenPet()}>
      {(pet) => (
        <PushButton onPress={() => props.care.dismount(pet().accountId)}>
          {readText('infostand.button.dismount')}
        </PushButton>
      )}
    </Show>
  );
};
