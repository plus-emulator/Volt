import type { Rental } from '@volt/world';
import { useWindowTexts } from '../window-texts.tsx';
import { followRental } from './follow-rental.ts';

interface RentalTimeProps {
  readonly rental: Rental;
  readonly place: 'room' | 'inventory';
}

export const RentalTime = (props: RentalTimeProps) => {
  const readText = useWindowTexts();
  const time = followRental(() => props.rental);
  const textKey = () => {
    if (props.place === 'room') return 'infostand.rent.expiration';
    return props.rental.endsAt === undefined ? 'inventory.rent.inactive' : 'inventory.rent.expiration';
  };
  return <>{readText(textKey(), { time: time() })}</>;
};
