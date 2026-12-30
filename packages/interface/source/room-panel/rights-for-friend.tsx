import type { Friends } from '@volt/world';
import { createMemo, createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import styles from './room-panel.module.css';
import { useWindowTexts } from '../window-texts.tsx';

interface RightsForFriendProps {
  readonly controls: OwnershipControls;
  readonly friends: Friends;
}

const NOBODY = 0;

export const RightsForFriend = (props: RightsForFriendProps) => {
  const text = useWindowTexts();
  const [chosenId, setChosenId] = createSignal(NOBODY);
  const friendsById = followSource(props.friends, (friends) => friends.friendsById);
  const holders = followSource(props.controls.ownership, ({ rightsHolders }) => rightsHolders);
  const options = createMemo(() => {
    const holderIds = new Set(holders().map(({ id }) => id));
    return [...friendsById().values()]
      .filter(({ id }) => id > NOBODY && !holderIds.has(id))
      .map(({ id, name }) => ({ value: id, title: name }))
      .toSorted((first, second) => first.title.localeCompare(second.title));
  });
  const give = (): void => {
    props.controls.giveRights(chosenId());
    setChosenId(NOBODY);
  };
  return (
    <div class={styles['friend']}>
      <SelectField
        title={text('navigator.roomsettings.give_rights_friend')}
        options={options()}
        value={chosenId()}
        isDisabled={options().length === 0}
        onChange={setChosenId}
      />
      <PushButton isDisabled={chosenId() === NOBODY} onPress={give}>
        Give rights
      </PushButton>
    </div>
  );
};
