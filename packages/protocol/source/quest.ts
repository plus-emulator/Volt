import type { PacketReader } from './packet-reader.ts';

export interface Quest {
  readonly category: string;
  readonly finishedCount: number;
  readonly questCount: number;
  readonly rewardPointsType: number;
  readonly id: number;
  readonly isActive: boolean;
  readonly actionName: string;
  readonly imageVersion: string;
  readonly rewardAmount: number;
  readonly name: string;
  readonly progress: number;
  readonly goal: number;
  readonly order: number;
  readonly chainCode: string;
  readonly isEasy: boolean;
  readonly secondsLeft: number | undefined;
}

export const readQuest = (reader: PacketReader): Quest => {
  const quest = {
    category: reader.readString(),
    finishedCount: reader.readInteger(),
    questCount: reader.readInteger(),
    rewardPointsType: reader.readInteger(),
    id: reader.readInteger(),
    isActive: reader.readBoolean(),
    actionName: reader.readString(),
    imageVersion: reader.readString(),
    rewardAmount: reader.readInteger(),
    name: reader.readString(),
    progress: reader.readInteger(),
    goal: reader.readInteger(),
    order: reader.readInteger(),
  };
  reader.readString();
  const chainCode = reader.readString();
  const isEasy = reader.readBoolean();
  return { ...quest, chainCode, isEasy, secondsLeft: reader.readBoolean() ? reader.readInteger() : undefined };
};
