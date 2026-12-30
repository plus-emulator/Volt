import type { PremiumOffer, Price, RewardTrack } from '@volt/world';
import { Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { describeShortage } from '../describe-shortage.ts';
import { followSource } from '../follow-source.ts';
import type { ProgressControls } from '../progress-controls.ts';

interface PremiumCardProps {
  readonly track: RewardTrack;
  readonly controls: ProgressControls;
  readonly onClose: () => void;
}

const DIAMONDS_TYPE = 5;

const priceOffer = ({ credits, diamonds }: PremiumOffer): Price => ({
  credits,
  points: diamonds,
  pointsType: DIAMONDS_TYPE,
});

const describeCost = ({ credits, diamonds }: PremiumOffer): string =>
  [...(credits > 0 ? [`${credits} credits`] : []), ...(diamonds > 0 ? [`${diamonds} diamonds`] : [])].join(' and ');

const describeOffer = ({ boost, instantPoints }: PremiumOffer): string => {
  const fasterPercentage = Math.round((boost - 1) * 100);
  return [
    'You also get the premium rewards.',
    ...(fasterPercentage > 0 ? [`Tasks give ${fasterPercentage}% more points.`] : []),
    ...(instantPoints > 0 ? [`You get ${instantPoints} points at once.`] : []),
  ].join(' ');
};

export const PremiumCard = (props: PremiumCardProps) => {
  const { commands, purse } = props.controls;
  const offer = () => (props.track.hasPremium ? undefined : props.track.premiumOffer);
  const shortage = followSource(purse, (source) => {
    const wanted = offer();
    return wanted ? describeShortage(source, priceOffer(wanted)) : '';
  });
  return (
    <Show when={offer()}>
      {(shown) => (
        <ConfirmationCard
          question="Get premium?"
          consequence={shortage() || `You pay ${describeCost(shown())}. ${describeOffer(shown())}`}
          confirmTitle="Get premium"
          onConfirm={() => {
            if (!shortage()) commands.buyPremium(props.track.id);
          }}
          onClose={props.onClose}
        />
      )}
    </Show>
  );
};
