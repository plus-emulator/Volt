import type { ReviewedChat } from '@volt/world';
import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './reviewed-lines.module.css';

const SUSPECT = 0;

export const ReviewedLines = (props: Pick<ReviewedChat, 'speeches'>) => {
  const readText = useWindowTexts();
  const nameSpeaker = (speakerNumber: number): string =>
    speakerNumber === SUSPECT
      ? readText('guide.bully.request.guide.vote.perpetrator')
      : readText('guide.bully.request.guide.vote.anonymous', { id: speakerNumber });
  return (
    <ul class={[styles['lines'], scrollStyles['thin']]}>
      <For each={props.speeches}>
        {({ speakerNumber, text }) => (
          <li class={[styles['line'], speakerNumber === SUSPECT && styles['suspect']]}>
            <ArtIcon name={speakerNumber === SUSPECT ? 'guardian-suspect-face' : 'guardian-witness-face'} title="" />
            <p class={styles['words']}>
              <b>{nameSpeaker(speakerNumber)}:</b> {text}
            </p>
          </li>
        )}
      </For>
    </ul>
  );
};
