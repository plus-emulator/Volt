import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { EndedWindowProps } from './ended-window.tsx';
import styles from './guide-windows.module.css';
import { GuideHeading } from './guide-heading.tsx';
import { LargeChoice } from './large-choice.tsx';

export const LostWindow = (props: EndedWindowProps) => {
  const readText = useWindowTexts();
  const { commands, windows } = props.controls.guides;
  const session = () => props.stage.session;
  const askAgain = (): void => {
    windows.openDraft(session().request);
    commands.rate(false);
  };
  return (
    <div class={styles['rating']}>
      <GuideHeading
        name={session().partner.name}
        onOpenProfile={() => props.controls.profile.commands.open(session().partner.accountId)}
        onReport={props.onReport}
      />
      <h3 class={styles['heading']}>{readText('guide.help.request.user.guide.disconnected.error.heading')}</h3>
      <p>{readText('guide.help.request.user.guide.disconnected.error.desc')}</p>
      <div class={styles['lost']}>
        <ArtIcon name="guide-lost" title="" />
        <LargeChoice onPress={askAgain}>
          {readText('guide.help.request.user.guide.disconnected.resubmit.button')}
        </LargeChoice>
      </div>
    </div>
  );
};
