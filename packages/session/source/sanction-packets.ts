import {
  encodeBanPlayerFromHotel,
  encodeCautionPlayer,
  encodeKickPlayerFromHotel,
  encodeLockTrading,
  encodeMessagePlayer,
  encodeMutePlayerInHotel,
} from '@volt/protocol/panel-packets.ts';
import type { Sanction, SanctionOrder } from '@volt/world';

const MINUTES_PER_DAY = 1440;
const NO_REPORT = -1;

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
  message: (order) =>
    encodeMessagePlayer({ ...order, unusedLink: '', unusedTitle: '', reportId: order.reportId ?? NO_REPORT }),
  caution: (order) => encodeCautionPlayer({ ...order, reportId: order.reportId ?? NO_REPORT }),
  mute: encodeMutePlayerInHotel,
  kick: encodeKickPlayerFromHotel,
  banFor18Hours: banWith(3),
  banFor7Days: banWith(4),
  banFor30Days: banWith(5),
  banFor30DaysAgain: banWith(7),
  banForever: banWith(6),
  lockTradingFor7Days: lockTradingFor(7),
  lockTradingFor365Days: lockTradingFor(365),
};

export const encodeSanction = (order: SanctionOrder): Uint8Array<ArrayBuffer> =>
  SANCTION_ENCODERS[order.sanction](order);
