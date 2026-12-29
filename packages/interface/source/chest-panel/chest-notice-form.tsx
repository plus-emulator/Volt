import type { ChestNotices } from '@volt/world';
import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import type { ChestPageProps } from './chest-page-props.ts';
import styles from './chest-panel.module.css';

interface NoticeField {
  readonly name: Exclude<keyof ChestNotices, 'noticeMode'>;
  readonly title: string;
  readonly isForWired: boolean;
}

const NOTICE_FIELDS: readonly NoticeField[] = [
  { name: 'hasFullNotice', title: 'The chest is full', isForWired: false },
  { name: 'hasDonationNotice', title: 'Someone donates', isForWired: false },
  { name: 'hasWithdrawalNotice', title: 'Someone takes something out', isForWired: true },
  { name: 'hasEmptyNotice', title: 'The chest is empty', isForWired: true },
  { name: 'hasWiredNotice', title: 'Wired uses the chest', isForWired: true },
];

const NOTICE_MODES: readonly SelectOption<number>[] = [
  { value: 0, title: 'Always' },
  { value: 1, title: 'Only when I am not in the room' },
];

export const ChestNoticeForm = (props: ChestPageProps) => {
  const change = (wanted: Partial<ChestNotices>): void =>
    props.controls.commands.changeNotices(props.chest.furnitureId, { ...props.settings, ...wanted });
  return (
    <div class={styles['fields']}>
      <SelectField
        title="Tell me"
        options={NOTICE_MODES}
        value={props.settings.noticeMode}
        onChange={(noticeMode) => change({ noticeMode })}
      />
      <For each={NOTICE_FIELDS}>
        {({ isForWired, name, title }) => (
          <CheckField
            title={isForWired ? `${title} (Wired chests only)` : title}
            isChecked={props.settings[name]}
            isDisabled={isForWired && !props.settings.isWired}
            onChange={(isChecked) => change({ [name]: isChecked })}
          />
        )}
      </For>
    </div>
  );
};
