import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { EndedWindowProps } from './ended-window.tsx';
import styles from './guide-windows.module.css';
import { GuideHeading } from './guide-heading.tsx';
import { LargeChoice } from './large-choice.tsx';

export const RatingWindow = (props: EndedWindowProps) => {
  const readText = useWindowTexts();
  const { commands } = props.controls.guides;
  const partner = () => props.stage.session.partner;
  return (
    <div class={styles['rating']}>
      <GuideHeading
        name={partner().name}
        onOpenProfile={() => props.controls.profile.commands.open(partner().accountId)}
        onReport={props.onReport}
      />
      <h3 class={styles['subheading']}>{readText('guide.help.request.user.feedback.closed.title')}</h3>
      <p>{readText('guide.help.request.user.feedback.closed.desc')}</p>
      <div class={styles['question']}>
        <ArtIcon name="guide-rating" title="" />
        <h3 class={styles['subheading']}>{readText('guide.help.request.user.feedback.question')}</h3>
        <div class={styles['choices']}>
          <LargeChoice onPress={() => commands.rate(true)}>
            {readText('guide.help.request.user.feedback.positive.button')}
          </LargeChoice>
          <LargeChoice onPress={() => commands.rate(false)}>
            {readText('guide.help.request.user.feedback.negative.button')}
          </LargeChoice>
        </div>
      </div>
    </div>
  );
};
