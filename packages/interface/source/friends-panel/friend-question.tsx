import { Portal } from '@solidjs/web';
import { type Element as SolidElement } from 'solid-js';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { Size } from '../panel/window-rules.ts';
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
            <LookButton look="plain" isMainAction isDisabled={props.isConfirmable === false} onPress={props.onConfirm}>
              {props.confirmTitle}
            </LookButton>
            <LookButton look="plain" onPress={props.onClose}>
              {readText('generic.cancel')}
            </LookButton>
          </footer>
        </div>
      </Panel>
    </Portal>
  );
};
