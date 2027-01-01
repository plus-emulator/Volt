import type { ContestantResult } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './ask-friend.module.css';

interface AskFriendProps {
  readonly contestant: ContestantResult;
  readonly controls: Pick<SnowstormControls, 'friends' | 'player' | 'snowstorm'>;
}

export const AskFriend = (props: AskFriendProps) => {
  const { friends, player, snowstorm } = props.controls;
  const readText = useWindowTexts();
  const [isAsked, setIsAsked] = createSignal(false);
  const friendsById = followSource(friends.friends, (source) => source.friendsById);
  const canAsk = () =>
    !isAsked() && props.contestant.playerId !== player.details?.id && !friendsById().has(props.contestant.playerId);
  return (
    <Show when={canAsk()}>
      <button
        class={styles['ask']}
        type="button"
        data-team={props.contestant.team}
        aria-label={readText('snowwar.add_friend.tooltip')}
        title={readText('snowwar.add_friend.tooltip')}
        onClick={() => {
          setIsAsked(true);
          friends.commands.requestFriendship(props.contestant.name);
          snowstorm.hear(props.contestant.playerId, readText('snowwar.friend_request.sent'));
        }}
      />
    </Show>
  );
};
