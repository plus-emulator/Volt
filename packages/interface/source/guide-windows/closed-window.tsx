import { LinkButton } from '../link-button/link-button.tsx';
import { PlayerFace } from '../player-face/player-face.tsx';
import type { GuideControls } from '../guide-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { StageOf } from './find-stage.ts';
import styles from './guide-windows.module.css';
import { LargeChoice } from './large-choice.tsx';

interface ClosedWindowProps {
  readonly stage: StageOf<'ended'>;
  readonly commands: GuideControls['commands'];
  readonly onReport: () => void;
}

export const ClosedWindow = (props: ClosedWindowProps) => {
  const readText = useWindowTexts();
  const partner = () => props.stage.session.partner;
  return (
    <div class={styles['closed']}>
      <span class={styles['face']}>
        <PlayerFace figure={partner().figure} />
      </span>
      <div class={styles['result']}>
        <h3 class={styles['heading']}>{readText('guide.help.request.guide.closed.heading')}</h3>
        <p>
          {props.stage.end === 'byGuide'
            ? readText('guide.help.request.guide.closed.reason.you')
            : readText('guide.help.request.guide.closed.reason.other', { name: partner().name })}
        </p>
        <b>{readText('guide.help.request.guide.closed.thanks')}</b>
        <LargeChoice onPress={() => props.commands.rate(true)}>
          {readText('guide.help.request.user.thanks.close.button')}
        </LargeChoice>
        <LinkButton onPress={props.onReport}>
          {readText('guide.help.request.guide.closed.report.link', { name: partner().name })}
        </LinkButton>
      </div>
    </div>
  );
};
