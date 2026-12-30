import type { Element as SolidElement } from 'solid-js';
import type { GroupWord } from '../group-words/group-words.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import styles from './group-window.module.css';
import { findStepPicture, readStepWords } from './group-steps.ts';

export const GROUP_WINDOW_RULES: WindowRules = { size: [392, 497], place: 'center', margins: [33, 0, 3] };

interface GroupFormHeadingProps {
  readonly step: number;
  readonly isEditing: boolean;
  readonly word: GroupWord;
  readonly locateImage: (path: string) => string;
  readonly children: SolidElement;
}

export const GroupFormHeading = (props: GroupFormHeadingProps) => {
  const words = () => readStepWords(props.word, props.step, props.isEditing);
  return (
    <header class={styles['heading']} data-editing={props.isEditing ? '' : undefined}>
      <img class={styles['picture']} src={props.locateImage(findStepPicture(props.step))} alt="" />
      <strong class={styles['caption']}>{words().caption}</strong>
      <span class={styles['description']}>{words().description}</span>
      {props.children}
    </header>
  );
};
