import type { PremiumOffer, Price, RewardTrack } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { describeShortage } from '../describe-shortage.ts';
import { followSource } from '../follow-source.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { ProgressRow } from '../progress-row/progress-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';

interface PremiumCardProps {
  readonly track: RewardTrack;
  readonly controls: ProgressControls;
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
  const { commands, locateImage, purse } = props.controls;
  const [isConfirming, setIsConfirming] = createSignal(false);
  const offer = () => (props.track.hasPremium ? undefined : props.track.premiumOffer);
  const shortage = followSource(purse, (source) => {
    const wanted = offer();
    return wanted ? describeShortage(source, priceOffer(wanted)) : '';
  });
  return (
    <Show when={offer()}>
      {(shown) => (
        <ProgressRow title="Premium" text={describeOffer(shown())} note={shortage() || undefined}>
          <PriceTag price={priceOffer(shown())} locateImage={locateImage} />
          <PushButton isDisabled={shortage() !== ''} onPress={() => setIsConfirming(true)}>
            Get premium
          </PushButton>
          <Show when={isConfirming()}>
            <ConfirmationCard
              question="Get premium?"
              consequence={`You pay ${describeCost(shown())}. ${describeOffer(shown())}`}
              confirmTitle="Get premium"
              onConfirm={() => commands.buyPremium(props.track.id)}
              onClose={() => setIsConfirming(false)}
            />
          </Show>
        </ProgressRow>
      )}
    </Show>
  );
};
