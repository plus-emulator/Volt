import type { FloorFurniture, FurnitureReference, Player } from '@volt/world';
import type { FurnitureClassifier } from '../building-controls.ts';

const TELEPORTER_CLASS = 'teleport';

type Candidate = Pick<FloorFurniture, 'ownerId' | 'typeId'> & Pick<FurnitureReference, 'kind'>;

export const createTeleporterFinder =
  (player: Player) =>
  (classifier: FurnitureClassifier, { kind, ownerId, typeId }: Candidate): boolean =>
    kind === 'floor' &&
    ownerId === player.details?.id &&
    classifier.classify({ kind, typeId }, 'furnitureType') === TELEPORTER_CLASS;
