import type { Element as SolidElement } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import styles from './group-window.module.css';
import type { GroupFormPage } from './group-form-page.ts';
import { findStepPicture, readStepWords } from './group-steps.ts';

export const GROUP_WINDOW_RULES: WindowRules = { size: [392, 497], place: 'center', margins: [33, 0, 3] };

interface GroupFormHeadingProps {
  readonly page: GroupFormPage;
  readonly isEditing: boolean;
  readonly locateImage: (path: string) => string;
  readonly children: SolidElement;
}

export const GroupFormHeading = (props: GroupFormHeadingProps) => {
  const readText = useWindowTexts();
  const words = () => readStepWords(readText, props.page, props.isEditing);
  return (
    <header class={styles['heading']} data-editing={props.isEditing ? '' : undefined}>
      <img class={styles['picture']} src={props.locateImage(findStepPicture(props.page))} alt="" />
      <strong class={styles['caption']}>{words().caption}</strong>
      <span class={styles['description']}>{words().description}</span>
      {props.children}
    </header>
  );
};
