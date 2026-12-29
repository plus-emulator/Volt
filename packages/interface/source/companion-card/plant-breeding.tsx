import { type Avatar, findPetSpecies } from '@volt/world';
import { ConfirmedChoice } from '../confirmed-choice/confirmed-choice.tsx';
import { followSource } from '../follow-source.ts';
import type { RoomControls } from '../room-controls.ts';

interface PlantBreedingProps {
  readonly plant: Avatar;
  readonly controls: RoomControls;
}

export const PlantBreeding = (props: PlantBreedingProps) => {
  const { companions, room } = props.controls;
  const isPartner = (avatar: Avatar): boolean =>
    avatar.canBreed &&
    avatar.roomIndex !== props.plant.roomIndex &&
    avatar.owner?.id === props.plant.owner?.id &&
    findPetSpecies(avatar) === 'plant';
  const partners = followSource(room, ({ avatars }) =>
    [...avatars.values()].filter(isPartner).map(({ accountId, name }) => ({ id: accountId, title: name })),
  );
  return (
    <ConfirmedChoice
      choices={partners()}
      prompt={`Choose a partner for ${props.plant.name}.`}
      emptyNotice="You need a second plant that is fully grown, alive and has not bred yet."
      question={({ title }) =>
        `Breed ${props.plant.name} with ${title}? You get one seed. Neither plant can breed again without a potion.`
      }
      onConfirm={(partnerId) => companions.commands.care.breed(props.plant.accountId, partnerId)}
    />
  );
};
