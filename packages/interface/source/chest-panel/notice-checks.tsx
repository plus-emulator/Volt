import type { ChestNotices } from '@volt/world';
import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { Section } from '../wired-fields/section.tsx';
import styles from './chest-panel.module.css';

interface NoticeChecksProps {
  readonly notices: ChestNotices;
  readonly group: keyof typeof GROUPS;
  readonly isDisabled?: boolean;
  readonly onChange: (change: Partial<ChestNotices>) => void;
}

const GROUPS = {
  generic: {
    title: 'wiredchests.notification_settings.enable_notifications.generic',
    checks: [
      { name: 'hasFullNotice', title: 'wiredchests.notification_settings.enable_notifications.generic.0' },
      { name: 'hasDonationNotice', title: 'wiredchests.notification_settings.enable_notifications.generic.1' },
    ],
  },
  wired: {
    title: 'wiredchests.notification_settings.enable_notifications.wired',
    checks: [
      { name: 'hasWithdrawalNotice', title: 'wiredchests.notification_settings.enable_notifications.wired.0' },
      { name: 'hasEmptyNotice', title: 'wiredchests.notification_settings.enable_notifications.wired.1' },
      { name: 'hasWiredNotice', title: 'wiredchests.notification_settings.enable_notifications.wired.2' },
    ],
  },
} as const;

export const NoticeChecks = (props: NoticeChecksProps) => {
  const readText = useWindowTexts();
  const group = () => GROUPS[props.group];
  return (
    <fieldset class={styles['group']} disabled={props.isDisabled}>
      <Section title={readText(group().title)} hasRuler={props.group === 'wired'}>
        <div class={styles['checks']}>
          <For each={group().checks}>
            {({ name, title }) => (
              <CheckField
                title={readText(title)}
                isChecked={props.notices[name]}
                onChange={(isChecked) => props.onChange({ [name]: isChecked })}
              />
            )}
          </For>
        </div>
      </Section>
    </fieldset>
  );
};
