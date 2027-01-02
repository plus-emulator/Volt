import type { HelpRequest } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { OfferCard } from './offer-card.tsx';
import styles from './offer-card.module.css';

interface OfferWindowProps {
  readonly request: HelpRequest;
  readonly answerBy: number;
  readonly onAnswer: (isAccepted: boolean) => void;
}

export const OfferWindow = (props: OfferWindowProps) => {
  const readText = useWindowTexts();
  const isTour = () => props.request.kind !== 'question';
  const title = () =>
    readText(
      isTour() ? 'guide.help.request.guide.accept.tour_request.title' : 'guide.help.request.guide.accept.request.title',
    );
  return (
    <>
      <OfferCard
        picture="guide-request"
        title={title()}
        answerBy={props.answerBy}
        acceptTitle={readText('guide.help.request.guide.accept.accept.button')}
        refuseTitle={readText('guide.help.request.guide.accept.skip.link')}
        isBrief={isTour()}
        onAnswer={props.onAnswer}
      >
        <Show when={!isTour()}>
          <p class={styles['kind']}>{readText('guide.help.request.type.1')}</p>
        </Show>
        <p class={styles['request']}>{props.request.text}</p>
      </OfferCard>
      <Show when={isTour()}>
        <span class={styles['tour']}>
          <ArtIcon name="guide-tour" title="" />
        </span>
      </Show>
    </>
  );
};
