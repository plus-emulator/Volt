import type { WiredMenuRefusal } from '@volt/world';

const REFUSAL_TEXTS: Readonly<Record<WiredMenuRefusal, string>> = {
  failed: 'The hotel could not do that.',
  noHolders: 'Nothing can hold this variable.',
  noHoldings: 'The hotel does not keep this variable for players.',
  unknownPlayer: 'This player holds no variable of this room.',
  ownerOnly: 'Only the owner of this room can do that.',
};

export const describeRefusal = (refusal: WiredMenuRefusal | undefined): string =>
  refusal ? REFUSAL_TEXTS[refusal] : '';
