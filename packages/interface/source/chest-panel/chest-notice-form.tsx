import type { ChestNotices } from '@volt/world';
import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { type KeyedOption, nameOptions } from '../name-options.ts';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { ChestPageProps } from './chest-page-props.ts';
import styles from './chest-panel.module.css';

interface NoticeField {
  readonly name: Exclude<keyof ChestNotices, 'noticeMode'>;
  readonly title: 'generic.0' | 'generic.1' | 'wired.0' | 'wired.1' | 'wired.2';
  readonly isForWired: boolean;
}

const NOTICE_FIELDS: readonly NoticeField[] = [
  { name: 'hasFullNotice', title: 'generic.0', isForWired: false },
  { name: 'hasDonationNotice', title: 'generic.1', isForWired: false },
  { name: 'hasWithdrawalNotice', title: 'wired.0', isForWired: true },
  { name: 'hasEmptyNotice', title: 'wired.1', isForWired: true },
  { name: 'hasWiredNotice', title: 'wired.2', isForWired: true },
];

const NOTICE_MODES: readonly KeyedOption<number>[] = [
  { value: 0, title: 'wiredchests.notification_settings.notification_mode.when.0' },
  { value: 1, title: 'wiredchests.notification_settings.notification_mode.when.1' },
];

export const ChestNoticeForm = (props: ChestPageProps) => {
  const readText = useWindowTexts();
  const change = (wanted: Partial<ChestNotices>): void =>
    props.controls.commands.changeNotices(props.chest.furnitureId, { ...props.settings, ...wanted });
  return (
    <div class={styles['fields']}>
      <SelectField
        title={readText('wiredchests.notification_settings.notification_mode.when')}
        options={nameOptions(NOTICE_MODES, readText)}
        value={props.settings.noticeMode}
        onChange={(noticeMode) => change({ noticeMode })}
      />
      <For each={NOTICE_FIELDS}>
        {({ isForWired, name, title }) => (
          <CheckField
            title={readText(`wiredchests.notification_settings.enable_notifications.${title}`)}
            isChecked={props.settings[name]}
            isDisabled={isForWired && !props.settings.isWired}
            onChange={(isChecked) => change({ [name]: isChecked })}
          />
        )}
      </For>
    </div>
  );
};
