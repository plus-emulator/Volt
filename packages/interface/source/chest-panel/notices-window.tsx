import type { ChestNotices } from '@volt/world';
import { createSignal } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { Section } from '../wired-fields/section.tsx';
import { SlotSection } from '../wired-form-window/slot-section.tsx';
import { WiredFormWindow } from '../wired-form-window/wired-form-window.tsx';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import styles from './chest-panel.module.css';
import type { ChestWindowProps } from './chest-window-props.ts';
import { closeOnNews, isSaved } from './close-on-news.ts';
import { NoticeChecks } from './notice-checks.tsx';

const WIDTH = 350;
const NOTICE_MODES = [0, 1] as const;

export const NoticesWindow = (props: ChestWindowProps) => {
  const readText = useWindowTexts();
  const [changes, setChanges] = createSignal<Partial<ChestNotices>>({});
  const draft = (): ChestNotices => ({ ...props.settings, ...changes() });
  const closeAfter = closeOnNews(
    props.controls.wiredChests,
    (news) => isSaved(news, props.chest, 'notices'),
    () => props.onClose(),
  );
  const change = (wanted: Partial<ChestNotices>): void => {
    setChanges((previous) => ({ ...previous, ...wanted }));
  };
  const save = (): void =>
    closeAfter(() => props.controls.wiredChests.commands.changeNotices(props.chest.furnitureId, draft()));
  return (
    <WiredFormWindow
      title={readText('wiredchests.notification_settings.title', { chest_type: props.typeName })}
      width={WIDTH}
      canSave={props.rights.canManage}
      onSave={save}
      onClose={props.onClose}
    >
      <Section title={readText('wiredchests.notification_settings.notification_info')} fold="folded">
        <p class={styles['note']}>{readText('wiredchests.notification_settings.notification_info.desc')}</p>
      </Section>
      <SlotSection title={readText('wiredchests.notification_settings.enable_notifications')}>
        <NoticeChecks group="generic" notices={draft()} onChange={change} />
        <NoticeChecks group="wired" notices={draft()} isDisabled={!props.settings.isWired} onChange={change} />
      </SlotSection>
      <SlotSection title={readText('wiredchests.notification_settings.notification_mode')}>
        <Section title={readText('wiredchests.notification_settings.notification_mode.when')} hasRuler={false}>
          <WiredSelect
            title={readText('wiredchests.notification_settings.notification_mode.when')}
            options={NOTICE_MODES.map((mode) => ({
              value: mode,
              title: readText(`wiredchests.notification_settings.notification_mode.when.${mode}`),
            }))}
            value={draft().noticeMode}
            onChange={(noticeMode) => change({ noticeMode })}
          />
        </Section>
      </SlotSection>
    </WiredFormWindow>
  );
};
