import type { PacketReader } from './packet-reader.ts';

interface PremiumOffer {
  readonly boost: number;
  readonly instantPoints: number;
  readonly diamonds: number;
  readonly credits: number;
}

interface TrackTaskLevel {
  readonly goal: number;
  readonly trackPoints: number;
  readonly isPremium: boolean;
}

interface TrackTask {
  readonly id: string;
  readonly actionType: string;
  readonly progress: number;
  readonly isPremium: boolean;
  readonly levels: readonly TrackTaskLevel[];
}

interface TrackReward {
  readonly id: string;
  readonly requiredPoints: number;
  readonly productType: number;
  readonly code: string;
  readonly detail: string;
  readonly amount: number;
  readonly isPremium: boolean;
  readonly isClaimed: boolean;
}

export interface RewardTrack {
  readonly id: string;
  readonly theme: string;
  readonly points: number;
  readonly premiumOffer: PremiumOffer | undefined;
  readonly hasPremium: boolean;
  readonly tasks: readonly TrackTask[];
  readonly rewards: readonly TrackReward[];
}

const readPremiumOffer = (reader: PacketReader): PremiumOffer => ({
  boost: reader.readDouble(),
  instantPoints: reader.readInteger(),
  diamonds: reader.readInteger(),
  credits: reader.readInteger(),
});

const readTrackTask = (reader: PacketReader): TrackTask => {
  const id = reader.readString();
  const actionType = reader.readString();
  reader.readString();
  return {
    id,
    actionType,
    progress: reader.readInteger(),
    isPremium: reader.readBoolean(),
    levels: reader.readList(() => ({
      goal: reader.readInteger(),
      trackPoints: reader.readInteger(),
      isPremium: reader.readBoolean(),
    })),
  };
};

const readTrackReward = (reader: PacketReader): TrackReward => {
  const reward = {
    id: reader.readString(),
    requiredPoints: reader.readInteger(),
    productType: reader.readShort(),
    code: reader.readString(),
    detail: reader.readString(),
    amount: reader.readInteger(),
    isPremium: reader.readBoolean(),
  };
  reader.readBoolean();
  return { ...reward, isClaimed: reader.readBoolean() };
};

export const readRewardTrack = (reader: PacketReader): RewardTrack => {
  const id = reader.readString();
  const theme = reader.readString();
  const points = reader.readInteger();
  const premiumOffer = reader.readBoolean() ? readPremiumOffer(reader) : undefined;
  const hasPremium = reader.readBoolean();
  reader.readBoolean();
  reader.readBoolean();
  return {
    id,
    theme,
    points,
    premiumOffer,
    hasPremium,
    tasks: reader.readList(readTrackTask),
    rewards: reader.readList(readTrackReward),
  };
};
