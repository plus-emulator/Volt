import type { RoomSettingsDraft, SettingsRefusal } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import { FadingNotice, type Notice } from '../fading-notice/fading-notice.tsx';
import type { OwnershipControls } from '../ownership-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './room-panel.module.css';

interface SaveBarProps {
  readonly controls: OwnershipControls;
  readonly draft: RoomSettingsDraft;
}

const REFUSAL_MESSAGES: Readonly<Record<SettingsRefusal, string>> = {
  sleepTime: 'Not saved: falling asleep takes 30 to 3600 seconds.',
  idleKickTime: 'Not saved: the kick comes after 60 to 36000 seconds, and at least 30 seconds after falling asleep.',
  rejected: 'The hotel did not save these settings.',
};

export const SaveBar = (props: SaveBarProps) => {
  const { ownership, requestSettings, saveSettings } = props.controls;
  const [notice, setNotice] = createSignal<Notice | undefined>();
  const findProblem = (): string => {
    if (props.draft.name.trim() === '') return 'Give the room a name.';
    if (props.draft.access === 'password' && props.draft.password === '') return 'Type a password for the door.';
    return '';
  };

  onCleanup(
    ownership.subscribe((change) => {
      if (change.kind === 'described' || change.roomId !== props.draft.roomId) return;
      if (change.kind === 'refused') setNotice({ message: REFUSAL_MESSAGES[change.reason] });
      if (change.kind !== 'saved') return;
      setNotice({ message: 'Saved.' });
      requestSettings(change.roomId);
    }),
  );

  return (
    <div class={styles['save']}>
      {findProblem() || <FadingNotice notice={notice()} onFade={() => setNotice(undefined)} />}
      <PushButton isMainAction isDisabled={findProblem() !== ''} onPress={() => saveSettings(props.draft)}>
        Save
      </PushButton>
    </div>
  );
};
