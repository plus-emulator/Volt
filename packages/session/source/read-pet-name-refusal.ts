import type { PetNameRefusal } from '@volt/world';

const PET_NAME_REFUSALS: Readonly<Record<number, PetNameRefusal['reason']>> = {
  1: 'tooLong',
  2: 'tooShort',
  3: 'forbiddenCharacters',
  4: 'forbiddenWords',
};

export const readPetNameRefusal = (packet: {
  readonly reason: number;
  readonly detail: string;
}): PetNameRefusal | undefined => {
  const reason = PET_NAME_REFUSALS[packet.reason];
  return reason && { reason, detail: packet.detail };
};
