import type { Friends } from '@volt/world';
import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { NameList } from '../name-list/name-list.tsx';
import type { OwnershipControls } from '../ownership-controls.ts';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './rights-holders.module.css';

interface RightsHoldersProps {
  readonly controls: OwnershipControls;
  readonly friends: Friends;
  readonly onOpenProfile: (accountId: number) => void;
}

const LONGEST_FILTER = 30;

const findByName = <Entry extends { readonly name: string }>(entries: readonly Entry[], part: string) =>
  entries.filter(({ name }) => name.toLowerCase().includes(part.toLowerCase()));

const followRights = ({ controls, friends }: Pick<RightsHoldersProps, 'controls' | 'friends'>) => {
  const holders = followSource(controls.ownership, ({ rightsHolders }) => rightsHolders);
  const friendsById = followSource(friends, (source) => source.friendsById);
  const others = createMemo(() => {
    const holderIds = new Set(holders().map(({ id }) => id));
    return [...friendsById().values()].filter(({ id }) => id > 0 && !holderIds.has(id));
  });
  return { holders, others };
};

const RightsClearing = (props: Pick<RightsHoldersProps, 'controls'>) => {
  const text = useWindowTexts();
  const [isAsking, setIsAsking] = createSignal(false);
  return (
    <>
      <LookButton look="thick" onPress={() => setIsAsking(true)}>
        {text('navigator.flatctrls.clear')}
      </LookButton>
      <Show when={isAsking()}>
        <ConfirmationCard
          question={text('navigator.flatctrls.removeconfirm.title')}
          consequence={text('navigator.flatctrls.removeconfirm.info')}
          confirmTitle={text('generic.ok')}
          onConfirm={props.controls.commands.removeAllRights}
          onClose={() => setIsAsking(false)}
        />
      </Show>
    </>
  );
};

export const RightsHolders = (props: RightsHoldersProps) => {
  const text = useWindowTexts();
  const [filter, setFilter] = createSignal('');
  const { holders, others } = followRights(props);
  const shownHolders = createMemo(() => findByName(holders(), filter()));
  const shownOthers = createMemo(() => findByName(others(), filter()));

  onSettled(props.controls.commands.requestRightsHolders);

  return (
    <div class={styles['rights']}>
      <label class={styles['filter']}>
        <strong>{text('navigator.flatctrls.filter')}</strong>
        <TextField
          type="text"
          label={text('navigator.flatctrls.filter')}
          hint=""
          text={filter()}
          longestText={LONGEST_FILTER}
          onInput={setFilter}
        />
      </label>
      <p>
        {text('navigator.flatctrls.userswithrights', { displayed: shownHolders().length, total: holders().length })}
      </p>
      <div class={styles['holders']}>
        <NameList
          arrow="right"
          entries={shownHolders()}
          onOpenProfile={props.onOpenProfile}
          onPress={({ id }) => props.controls.commands.removeRights(id)}
        >
          <RightsClearing {...props} />
        </NameList>
      </div>
      <p>{text('navigator.flatctrls.friends', { displayed: shownOthers().length, total: others().length })}</p>
      <div class={styles['holders']}>
        <NameList
          arrow="left"
          entries={shownOthers()}
          onOpenProfile={props.onOpenProfile}
          onPress={({ id }) => props.controls.commands.giveRights(id)}
        />
      </div>
    </div>
  );
};
