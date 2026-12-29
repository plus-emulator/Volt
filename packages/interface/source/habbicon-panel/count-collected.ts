import { type Habbicon, type HabbiconSet, isOwnedHabbicon } from '@volt/world';

const isCollected = (habbicon: Habbicon): boolean => isOwnedHabbicon(habbicon) || habbicon.state === 'claimable';

export const countCollected = ({ habbicons }: HabbiconSet): number => habbicons.filter(isCollected).length;
