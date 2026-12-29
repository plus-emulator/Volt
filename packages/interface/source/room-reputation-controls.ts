import type { RoomReputation } from '@volt/world';

export interface RoomReputationControls {
  readonly reputation: RoomReputation;
  readonly commands: {
    readonly praise: () => void;
    readonly toggleStaffPick: () => void;
  };
}
