import type { BadgeKit, GroupDraft } from '@volt/world';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import type { TextReader } from '../window-texts.tsx';
import cellStyles from './color-cells.module.css';
import styles from './color-step.module.css';
import { findColorId, findHexCode, listColorOptions } from './group-colors.ts';
import { ColorBox } from './group-look-boxes.tsx';
import windowStyles from './group-window.module.css';

interface GroupColorStepProps {
  readonly badgeKit: BadgeKit;
  readonly draft: GroupDraft;
  readonly word: TextReader;
  readonly onChange: (change: Partial<GroupDraft>) => void;
}

export const GroupColorStep = (props: GroupColorStepProps) => (
  <>
    <b class={[windowStyles['boxTitle'], styles['previewTitle']]}>{props.word('group.edit.color.guild.color')}</b>
    <span class={styles['preview']}>
      <ColorBox badgeKit={props.badgeKit} draft={props.draft} />
    </span>
    <b class={[windowStyles['boxTitle'], styles['firstTitle']]}>{props.word('group.edit.color.primary.color')}</b>
    <b class={[windowStyles['boxTitle'], styles['secondTitle']]}>{props.word('group.edit.color.secondary.color')}</b>
    <div class={[cellStyles['cells'], styles['first']]}>
      <ColorChoice
        options={listColorOptions(props.badgeKit.firstColors)}
        chosenCode={findHexCode(props.badgeKit.firstColors, props.draft.firstColorId)}
        onChoose={(hexCode) => props.onChange({ firstColorId: findColorId(props.badgeKit.firstColors, hexCode) })}
      />
    </div>
    <div class={[cellStyles['cells'], styles['second']]}>
      <ColorChoice
        options={listColorOptions(props.badgeKit.secondColors)}
        chosenCode={findHexCode(props.badgeKit.secondColors, props.draft.secondColorId)}
        onChoose={(hexCode) => props.onChange({ secondColorId: findColorId(props.badgeKit.secondColors, hexCode) })}
      />
    </div>
  </>
);
