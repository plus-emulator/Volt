import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createRaidDraft } from './create-raid-draft.ts';
import { RaidAnswers } from './raid-answers.tsx';
import { GuardCard, ProtectionCard } from './raid-cards.tsx';
import styles from './raid-protection-window.module.css';
import { RaidStatus } from './raid-status.tsx';

interface RaidProtectionWindowProps {
  readonly controls: Pick<HotelControls, 'announcements' | 'ownership'>;
  readonly roomId: number;
  readonly onClose: () => void;
}

const RAID_RULES: WindowRules = { size: [430, 488], place: 'center', margins: [33, 0, 3] };

export const RaidProtectionWindow = (props: RaidProtectionWindowProps) => {
  const readText = useWindowTexts();
  const form = createRaidDraft({
    controls: props.controls,
    roomId: props.roomId,
    onSaved: () => props.onClose(),
  });
  const title = () => readText('raid.protection.settings.title');
  return (
    <Show when={form.draft()}>
      {(draft) => (
        <Panel title={title()} frame="red" rules={RAID_RULES} onClose={props.onClose}>
          <div class={styles['settings']}>
            <p class={[styles['card'], styles['advice']]}>{readText('raid.protection.settings.warning')}</p>
            <ProtectionCard draft={draft()} onChange={form.change} />
            <GuardCard draft={draft()} onChange={form.change} />
            <RaidStatus report={form.report()} />
            <div class={styles['commands']}>
              <PushButton onPress={props.onClose}>{readText('raid.protection.settings.cancel')}</PushButton>
              <PushButton isMainAction isDisabled={form.confirmation.stage() !== 'choosing'} onPress={form.save}>
                {readText('raid.protection.settings.save')}
              </PushButton>
            </div>
          </div>
          <RaidAnswers form={form} />
        </Panel>
      )}
    </Show>
  );
};
