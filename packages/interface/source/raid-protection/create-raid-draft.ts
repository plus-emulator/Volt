import type { RaidSaveAnswer, RaidSettings } from '@volt/world';
import { createSignal, onCleanup, onSettled } from 'solid-js';
import { createConfirmation } from '../create-confirmation.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface RaidDraftSources {
  readonly controls: Pick<HotelControls, 'announcements' | 'ownership'>;
  readonly roomId: number;
  readonly onSaved: () => void;
}

const FAILURES: Readonly<Record<Exclude<RaidSaveAnswer, 'saved'>, WindowTextKey>> = {
  disabled: 'raid.protection.settings.save.fail.1',
  roomGone: 'raid.protection.settings.save.fail.2',
  forbidden: 'raid.protection.settings.save.fail.3',
  invalid: 'raid.protection.settings.save.fail.4',
  unconfirmed: 'raid.protection.settings.save.fail.5',
  failed: 'raid.protection.settings.save.fail.6',
};

export const createRaidDraft = ({ controls, onSaved, roomId }: RaidDraftSources) => {
  const readText = useWindowTexts();
  const { commands, raidProtection } = controls.ownership;
  const report = followSource(raidProtection, (source) =>
    source.report?.roomId === roomId ? source.report : undefined,
  );
  const [draft, setDraft] = createSignal<RaidSettings | undefined>(() => report()?.settings);
  const confirmation = createConfirmation(() => readText(FAILURES.failed));

  const send = (isConfirmed: boolean): void => {
    const settings = draft();
    if (settings) confirmation.send(() => commands.saveRaidProtection(roomId, settings, isConfirmed));
  };
  const receive = (answer: RaidSaveAnswer): void => {
    confirmation.settle(answer === 'saved' ? '' : readText(FAILURES[answer]));
    if (answer !== 'saved') return;
    const text = readText('raid.protection.settings.save.success');
    controls.announcements.commands.add({ kind: 'notice', text, imageUrl: undefined, onPress: undefined });
    onSaved();
  };

  onSettled(() => commands.requestRaidProtection(roomId));
  onCleanup(
    raidProtection.subscribe((change) => {
      if (change.kind === 'answered' && change.roomId === roomId) receive(change.answer);
    }),
  );
  return {
    confirmation,
    draft,
    report,
    change: (part: Partial<RaidSettings>): void => {
      setDraft((shown) => shown && { ...shown, ...part });
    },
    confirm: (): void => send(true),
    save: (): void => {
      if (draft()?.isEnabled && !report()?.settings.isEnabled) confirmation.ask();
      else send(false);
    },
  };
};

export type RaidDraft = ReturnType<typeof createRaidDraft>;
