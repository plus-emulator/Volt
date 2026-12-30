import { createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { NameList } from '../name-list/name-list.tsx';
import type { OwnershipControls } from '../ownership-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './rules-page.module.css';

interface BannedPlayersProps {
  readonly controls: OwnershipControls;
  readonly onOpenProfile: (accountId: number) => void;
}

export const BannedPlayers = (props: BannedPlayersProps) => {
  const text = useWindowTexts();
  const players = followSource(props.controls.ownership, ({ bannedPlayers }) => bannedPlayers);
  const [chosenName, setChosenName] = createSignal<string | undefined>();
  const liftBan = (): void => {
    const player = players().find(({ name }) => name === chosenName());
    if (player) props.controls.commands.liftBan(player.id);
  };
  onSettled(props.controls.commands.requestBannedPlayers);
  return (
    <div class={styles['banned']}>
      <NameList
        entries={players()}
        chosenName={chosenName()}
        onOpenProfile={props.onOpenProfile}
        onPress={({ name }) => setChosenName(name)}
      />
      <span>{text('navigator.roomsettings.moderation.banned.users')}</span>
      <PushButton onPress={liftBan}>{text('navigator.roomsettings.moderation.unban')}</PushButton>
    </div>
  );
};
