import type { WiredRoomSettings } from '@volt/world';
import { For, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import styles from './wired-menu-panel.module.css';

interface AudienceFieldsProps {
  readonly settings: WiredRoomSettings;
  readonly canChange: boolean;
  readonly onChange: (change: Partial<WiredRoomSettings>) => void;
}

interface AudienceProps {
  readonly title: string;
  readonly groups: readonly Group[];
  readonly chosen: number;
  readonly implied: number;
  readonly canChange: boolean;
  readonly onChange: (chosen: number) => void;
}

interface Group {
  readonly bit: number;
  readonly title: string;
}

const EVERYONE = 1;
const GROUP_MEMBERS = 4;
const GROUP_ADMINS = 8;

const CHANGER_GROUPS: readonly Group[] = [
  { bit: 2, title: 'Players with rights' },
  { bit: GROUP_MEMBERS, title: 'Group members' },
  { bit: GROUP_ADMINS, title: 'Group admins' },
];
const READER_GROUPS: readonly Group[] = [{ bit: EVERYONE, title: 'Everyone' }, ...CHANGER_GROUPS];
const ALL_CHANGERS = CHANGER_GROUPS.reduce((bits, { bit }) => bits + bit, 0);

const hasBit = (bits: number, bit: number): boolean => Math.floor(bits / bit) % 2 === 1;

const findImplied = (chosen: number): number => {
  if (hasBit(chosen, EVERYONE)) return ALL_CHANGERS;
  return hasBit(chosen, GROUP_MEMBERS) ? GROUP_ADMINS : 0;
};

const Audience = (props: AudienceProps) => {
  const isImplied = (bit: number): boolean => hasBit(props.implied, bit) || hasBit(findImplied(props.chosen), bit);
  return (
    <fieldset class={styles['audience']} disabled={!props.canChange}>
      <legend class={styles['heading']}>{props.title}</legend>
      <For each={props.groups}>
        {({ bit, title }) => (
          <CheckField
            title={title}
            isChecked={hasBit(props.chosen, bit) || isImplied(bit)}
            isDisabled={isImplied(bit)}
            onChange={(isChecked) => props.onChange(props.chosen + (isChecked ? bit : -bit))}
          />
        )}
      </For>
    </fieldset>
  );
};

export const AudienceFields = (props: AudienceFieldsProps) => (
  <>
    <Show when={!props.canChange}>
      <p class={styles['text']}>Only the owner of this room can change these settings.</p>
    </Show>
    <div class={styles['audiences']}>
      <Audience
        title="May change Wired"
        groups={CHANGER_GROUPS}
        chosen={props.settings.changers}
        implied={0}
        canChange={props.canChange}
        onChange={(changers) => props.onChange({ changers })}
      />
      <Audience
        title="May look at Wired"
        groups={READER_GROUPS}
        chosen={props.settings.readers}
        implied={props.settings.changers}
        canChange={props.canChange}
        onChange={(readers) => props.onChange({ readers })}
      />
    </div>
  </>
);
