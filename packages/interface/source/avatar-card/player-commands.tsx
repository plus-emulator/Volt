import { type Avatar, findAvatarPermissions } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { ModerationButtons } from './moderation-buttons.tsx';
import { OfficialButtons } from './official-buttons.tsx';
import { SocialButtons } from './social-buttons.tsx';

interface PlayerCommandsProps {
  readonly people: PeopleControls;
  readonly target: Avatar;
}

export const PlayerCommands = (props: PlayerCommandsProps) => {
  const [isModerating, setModerating] = createSignal(false);
  const permissions = followSource(props.people.room, (room) => findAvatarPermissions(room, props.target));
  const isAmbassador = followSource(props.people.player, (player) => player.permissions.has('ambassador'));
  const canModerate = () => {
    const { canTrade: _canTrade, ...powers } = permissions();
    return Object.values(powers).includes(true);
  };
  return (
    <Show
      when={isModerating()}
      fallback={
        <>
          <SocialButtons people={props.people} target={props.target} canTrade={permissions().canTrade} />
          <Show when={canModerate()}>
            <PushButton onPress={() => setModerating(true)}>Moderate</PushButton>
          </Show>
          <OfficialButtons people={props.people} target={props.target} isAmbassador={isAmbassador()} />
        </>
      }
    >
      <ModerationButtons
        accountId={props.target.accountId}
        moderation={props.people.moderation}
        permissions={permissions()}
        isAmbassador={isAmbassador()}
      />
      <PushButton onPress={() => setModerating(false)}>Back</PushButton>
    </Show>
  );
};
