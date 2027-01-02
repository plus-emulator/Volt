import { OfferCard } from '../guide-windows/offer-card.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface ReviewOfferProps {
  readonly answerBy: number;
  readonly onAnswer: (isAccepted: boolean) => void;
}

export const ReviewOffer = (props: ReviewOfferProps) => {
  const readText = useWindowTexts();
  return (
    <OfferCard
      picture="guardian-suspect"
      title={readText('guide.bully.request.guide.accept.request.title')}
      answerBy={props.answerBy}
      acceptTitle={readText('guide.bully.request.guide.accept.accept.button')}
      refuseTitle={readText('guide.bully.request.guide.accept.skip.link')}
      onAnswer={props.onAnswer}
    >
      <p>{readText('guide.bully.request.guide.accept.request.type')}</p>
      <p>{readText('guide.bully.request.guide.accept.request.description')}</p>
    </OfferCard>
  );
};
