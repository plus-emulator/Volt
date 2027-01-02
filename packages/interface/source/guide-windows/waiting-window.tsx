import { ArtIcon } from '../art-icon/art-icon.tsx';
import { measureAge } from '../measure-age.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { StageOf } from './find-stage.ts';
import styles from './guide-windows.module.css';
import { LargeChoice } from './large-choice.tsx';

interface WaitingWindowProps {
  readonly stage: StageOf<'waiting'>;
  readonly onCancel: () => void;
}

export const WaitingWindow = (props: WaitingWindowProps) => {
  const readText = useWindowTexts();
  const waitingTime = () => {
    const { amount, unit } = measureAge(props.stage.waitSeconds, 1);
    return readText(`friendlytime.${unit}`, { amount });
  };
  const isQuestion = () => props.stage.request.kind === 'question';
  return (
    <div class={styles['waiting']}>
      <div class={styles['ownRequest']}>
        <ArtIcon name="guide-waiting" title="" />
        <div>
          <h3 class={styles['heading']}>
            {readText(isQuestion() ? 'guide.help.request.type.1' : 'guide.help.request.type.0')}
          </h3>
          <p class={styles['ownText']}>{props.stage.request.text}</p>
        </div>
      </div>
      <h3 class={styles['heading']}>{readText('guide.help.request.user.pending.info.title')}</h3>
      <p>{readText('guide.help.request.user.pending.info.message')}</p>
      <p>{readText('guide.help.request.user.pending.info.waiting', { waitingtime: waitingTime() })}</p>
      <LargeChoice icon="guide-decline" onPress={props.onCancel}>
        {readText('guide.help.request.user.pending.cancel.button')}
      </LargeChoice>
    </div>
  );
};
