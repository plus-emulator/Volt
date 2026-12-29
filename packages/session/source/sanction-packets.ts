import {
  encodeBanPlayerFromHotel,
  encodeCautionPlayer,
  encodeKickPlayerFromHotel,
  encodeLockTrading,
  encodeMessagePlayer,
  encodeMutePlayerInHotel,
} from '@volt/protocol';
import type { Sanction } from '@volt/world';

const NO_TOPIC = 0;
const MINUTES_PER_DAY = 1440;

interface SanctionOrder {
  readonly accountId: number;
  readonly text: string;
  readonly topicId: number;
}

type SanctionEncoder = (order: SanctionOrder) => Uint8Array<ArrayBuffer>;

const banWith =
  (sanctionNumber: number): SanctionEncoder =>
  (order) =>
    encodeBanPlayerFromHotel({ ...order, sanctionNumber, isAvatarOnly: false });

const lockTradingFor =
  (days: number): SanctionEncoder =>
  (order) =>
    encodeLockTrading({ ...order, minutes: days * MINUTES_PER_DAY });

const SANCTION_ENCODERS: Readonly<Record<Sanction, SanctionEncoder>> = {
  message: encodeMessagePlayer,
  caution: encodeCautionPlayer,
  mute: encodeMutePlayerInHotel,
  kick: encodeKickPlayerFromHotel,
  banFor18Hours: banWith(3),
  banFor7Days: banWith(4),
  banFor30Days: banWith(5),
  banForever: banWith(6),
  lockTradingFor7Days: lockTradingFor(7),
  lockTradingFor365Days: lockTradingFor(365),
};

export const encodeSanction = (sanction: Sanction, accountId: number, text: string): Uint8Array<ArrayBuffer> =>
  SANCTION_ENCODERS[sanction]({ accountId, text, topicId: NO_TOPIC });
