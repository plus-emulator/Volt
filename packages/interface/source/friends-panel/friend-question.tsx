import { Portal } from '@solidjs/web';
import { type Element as SolidElement } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { Size } from '../panel/window-rules.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './friend-question.module.css';

export interface QuestionPlace {
  readonly middleX: number;
  readonly middleY: number;
}

interface FriendQuestionProps {
  readonly title: string;
  readonly size: Size;
  readonly place: QuestionPlace;
  readonly children: SolidElement;
  readonly confirmTitle: string;
  readonly isConfirmable?: boolean;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

export const FriendQuestion = (props: FriendQuestionProps) => {
  loadPanelArt('plain-buttons');
  const readText = useWindowTexts();
  return (
    <Portal>
      <Panel
        title={props.title}
        frame="blue"
        rules={{
          size: props.size,
          place: [{ middle: props.place.middleX }, { middle: props.place.middleY }],
          margins: [25, 6, 7],
        }}
        onClose={props.onClose}
      >
        <div class={styles['question']}>
          <div class={styles['sheet']}>{props.children}</div>
          <footer class={styles['answers']}>
            <PushButton isDisabled={props.isConfirmable === false} onPress={props.onConfirm}>
              {props.confirmTitle}
            </PushButton>
            <PushButton onPress={props.onClose}>{readText('generic.cancel')}</PushButton>
          </footer>
        </div>
      </Panel>
    </Portal>
  );
};
