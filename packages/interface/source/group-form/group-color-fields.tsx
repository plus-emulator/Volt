import type { BadgeKit, GroupDraft } from '@volt/world';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { findColorId, findHexCode, listColorOptions } from './group-colors.ts';
import styles from './group-form.module.css';

interface GroupColorFieldsProps {
  readonly badgeKit: BadgeKit;
  readonly draft: GroupDraft;
  readonly onChange: (change: Partial<GroupDraft>) => void;
}

export const GroupColorFields = (props: GroupColorFieldsProps) => (
  <>
    <h3 class={styles['heading']}>First colour</h3>
    <ColorChoice
      options={listColorOptions(props.badgeKit.firstColors)}
      chosenCode={findHexCode(props.badgeKit.firstColors, props.draft.firstColorId)}
      onChoose={(hexCode) => props.onChange({ firstColorId: findColorId(props.badgeKit.firstColors, hexCode) })}
    />
    <h3 class={styles['heading']}>Second colour</h3>
    <ColorChoice
      options={listColorOptions(props.badgeKit.secondColors)}
      chosenCode={findHexCode(props.badgeKit.secondColors, props.draft.secondColorId)}
      onChoose={(hexCode) => props.onChange({ secondColorId: findColorId(props.badgeKit.secondColors, hexCode) })}
    />
  </>
);
