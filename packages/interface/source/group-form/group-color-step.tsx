import type { BadgeKit, GroupDraft } from '@volt/world';
import { useWindowTexts } from '../window-texts.tsx';
import { ColorCells } from './color-cells.tsx';
import styles from './color-step.module.css';
import { ColorBox } from './group-look-boxes.tsx';
import windowStyles from './group-window.module.css';

interface GroupColorStepProps {
  readonly badgeKit: BadgeKit;
  readonly draft: GroupDraft;
  readonly onChange: (change: Partial<GroupDraft>) => void;
}

export const GroupColorStep = (props: GroupColorStepProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <b class={[windowStyles['boxTitle'], styles['previewTitle']]}>{readText('group.edit.color.guild.color')}</b>
      <span class={styles['preview']}>
        <ColorBox badgeKit={props.badgeKit} draft={props.draft} />
      </span>
      <b class={[windowStyles['boxTitle'], styles['firstTitle']]}>{readText('group.edit.color.primary.color')}</b>
      <b class={[windowStyles['boxTitle'], styles['secondTitle']]}>{readText('group.edit.color.secondary.color')}</b>
      <ColorCells
        class={styles['first']}
        colors={props.badgeKit.firstColors}
        chosenId={props.draft.firstColorId}
        onChoose={(firstColorId) => props.onChange({ firstColorId })}
      />
      <ColorCells
        class={styles['second']}
        colors={props.badgeKit.secondColors}
        chosenId={props.draft.secondColorId}
        onChoose={(secondColorId) => props.onChange({ secondColorId })}
      />
    </>
  );
};
