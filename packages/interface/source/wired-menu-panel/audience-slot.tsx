import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import { type Audience, hasBit } from './audiences.ts';
import styles from './room-settings-page.module.css';
import parts from './wired-parts.module.css';

interface AudienceSlotProps {
  readonly title: string;
  readonly audiences: readonly Audience[];
  readonly chosen: number;
  readonly implied: readonly number[];
  readonly canChange: boolean;
  readonly onChange: (chosen: number) => void;
}

export const AudienceSlot = (props: AudienceSlotProps) => {
  const text = useWiredTexts();
  const isImplied = (group: number): boolean => props.implied.includes(group);
  return (
    <fieldset class={[parts['slot'], styles['options']]} aria-label={props.title}>
      <h5 class={styles['title']}>{props.title}</h5>
      <For each={props.audiences}>
        {(group) => (
          <CheckField
            title={text(`wiredmenu.settings.permission_level.${group}`)}
            isChecked={hasBit(props.chosen, group) || isImplied(group)}
            isDisabled={!props.canChange || isImplied(group)}
            onChange={(isChecked) => props.onChange(props.chosen + (isChecked ? 1 : -1) * 2 ** group)}
          />
        )}
      </For>
    </fieldset>
  );
};
