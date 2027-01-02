import type { HotelCampaigns } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

export const applyLoginOfDayPacket = createApplier<HotelCampaigns>({
  loginOfDayTold: (campaigns, { isFirst }) => campaigns.noteLogin(isFirst),
});
