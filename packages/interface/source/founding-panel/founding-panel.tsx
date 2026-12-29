import type { FoundingOptions, NewGroup, Player, Purse } from '@volt/world';
import { createSignal, Loading } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { GroupForm } from '../group-form/group-form.tsx';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './founding-panel.module.css';
import { GroupRoomField } from './group-room-field.tsx';

interface FoundingPanelProps {
  readonly options: FoundingOptions;
  readonly controls: GroupControls;
  readonly player: Player;
  readonly purse: Purse;
}

const FIRST_COLOR_ID = 1;

export const FoundingPanel = (props: FoundingPanelProps) => {
  const [draft, setDraft] = createSignal<NewGroup>({
    name: '',
    description: '',
    roomId: 0,
    badgePieces: props.options.badgePieces,
    firstColorId: FIRST_COLOR_ID,
    secondColorId: FIRST_COLOR_ID,
  });
  const isClubMember = followSource(props.player, (player) => player.isClubMember);
  const credits = followSource(props.purse, (purse) => purse.credits);
  const change = (part: Partial<NewGroup>): void => {
    setDraft((previous) => ({ ...previous, ...part }));
  };
  const findProblem = (): string => {
    if (!isClubMember()) return 'You need the club to found a group.';
    if (credits() < props.options.price) return 'You do not have enough credits.';
    if (draft().name.trim() === '') return 'Give the group a name.';
    return draft().roomId > 0 ? '' : 'Choose a group room.';
  };
  return (
    <Panel title="Found a group" onClose={props.controls.groups.stopFounding}>
      <div class={styles['founding']}>
        <Loading>
          <GroupForm draft={draft()} controls={props.controls} onChange={change}>
            <GroupRoomField
              rooms={props.options.rooms}
              chosenId={draft().roomId}
              onChoose={(roomId) => change({ roomId })}
            />
          </GroupForm>
        </Loading>
        <div class={styles['purchase']}>
          <span>{findProblem()}</span>
          <PushButton isDisabled={findProblem() !== ''} onPress={() => props.controls.commands.found(draft())}>
            Found for {props.options.price} credits
          </PushButton>
        </div>
      </div>
    </Panel>
  );
};
