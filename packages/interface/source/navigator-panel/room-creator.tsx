import type { NewRoom } from '@volt/world';
import { createEffect, createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { RoomBasicsFields } from '../room-basics/room-basics-fields.tsx';
import { CreatorFooter } from './creator-footer.tsx';
import { ModelGrid } from './model-grid.tsx';
import styles from './room-creator.module.css';

interface RoomCreatorProps {
  readonly controls: NavigatorControls;
  readonly onCancel: () => void;
}

const SHORTEST_NAME = 3;
const LONGEST_NAME = 25;
const LONGEST_DESCRIPTION = 128;
const EMPTY_ROOM = { name: '', description: '', capacity: 25, tradePolicy: 'nobody' } as const;

export const RoomCreator = (props: RoomCreatorProps) => {
  const { locateModelImage, navigator, player } = props.controls;
  const [draft, setDraft] = createSignal<Partial<NewRoom>>({});
  const models = followSource(navigator, (source) => source.models);
  const categories = followSource(navigator, (source) => source.categories);
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const ownRoomLimit = followSource(navigator, (source) => source.ownRoomLimit);
  const [hasNameError, setHasNameError] = createSignal(false);
  let sentDraft: Partial<NewRoom> | undefined;
  createEffect(ownRoomLimit, () => {
    sentDraft = undefined;
  });
  const room = (): NewRoom => ({
    ...EMPTY_ROOM,
    category: categories()[0]?.id ?? 0,
    modelName: models()[0]?.name ?? '',
    ...draft(),
  });
  const change = (part: Partial<NewRoom>): void => {
    setDraft((previous) => ({ ...previous, ...part }));
  };
  const create = (): void => {
    const name = room().name.trim();
    const isNamed = name.length >= SHORTEST_NAME;
    setHasNameError(!isNamed);
    if (!isNamed || draft() === sentDraft) return;
    sentDraft = draft();
    props.controls.createRoom({ ...room(), name });
  };

  return (
    <div class={styles['creator']}>
      <div class={styles['form']}>
        <RoomBasicsFields
          basics={room()}
          navigator={navigator}
          isClubMember={isClubMember()}
          longestName={LONGEST_NAME}
          longestDescription={LONGEST_DESCRIPTION}
          hasNameError={hasNameError()}
          onChange={change}
        />
        <CreatorFooter onCreate={create} onCancel={props.onCancel} />
      </div>
      <ModelGrid
        models={models()}
        selectedName={room().modelName}
        locateImage={locateModelImage}
        onSelect={(modelName) => change({ modelName })}
      />
    </div>
  );
};
