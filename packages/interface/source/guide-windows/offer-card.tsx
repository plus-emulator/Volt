import type { Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { Countdown } from './countdown.tsx';
import { LargeChoice } from './large-choice.tsx';
import styles from './offer-card.module.css';

interface OfferCardProps {
  readonly picture: string;
  readonly title: string;
  readonly answerBy: number;
  readonly acceptTitle: string;
  readonly refuseTitle: string;
  readonly isBrief?: boolean;
  readonly children: SolidElement;
  readonly onAnswer: (isAccepted: boolean) => void;
}

export const OfferCard = (props: OfferCardProps) => (
  <div class={styles['offer']}>
    <div class={styles['countdown']}>
      <Countdown endsAt={props.answerBy} />
    </div>
    <span class={styles['picture']}>
      <ArtIcon name={props.picture} title="" />
    </span>
    <h3 class={styles['title']}>{props.title}</h3>
    <div class={[styles['details'], props.isBrief && styles['brief']]}>{props.children}</div>
    <div class={styles['answers']}>
      <LargeChoice icon="guide-accept" onPress={() => props.onAnswer(true)}>
        {props.acceptTitle}
      </LargeChoice>
      <LinkButton onPress={() => props.onAnswer(false)}>{props.refuseTitle}</LinkButton>
    </div>
  </div>
);
