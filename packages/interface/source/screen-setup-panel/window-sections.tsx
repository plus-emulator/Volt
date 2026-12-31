import type { Element as SolidElement } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { Section } from '../wired-fields/section.tsx';
import { NameField } from './name-field.tsx';
import { LONGEST_GROUP } from './screen-limits.ts';
import styles from './window-sections.module.css';

interface WindowSectionsProps {
  readonly description: string;
  readonly group: string;
  readonly onGroup: (group: string) => void;
  readonly children: SolidElement;
}

export const WindowSections = (props: WindowSectionsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <Section title={readText('wired.ui.editor.title')}>
        <p class={styles['note']}>{props.description}</p>
        {props.children}
      </Section>
      <Section title={readText('wired.ui.window_id')} fold="folded">
        <p class={styles['note']}>{readText('wired.ui.window_id.description')}</p>
        <NameField
          label={readText('wired.ui.window_id')}
          name={props.group}
          longestName={LONGEST_GROUP}
          onInput={props.onGroup}
        />
      </Section>
    </>
  );
};
