import type { NewRoom } from '@volt/world';
import { createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { RoomBasicsFields } from '../room-basics/room-basics-fields.tsx';
import { createCreation } from './create-creation.ts';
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
  const { locateModelImage, navigator, player, prepareRoom } = props.controls;
  const [draft, setDraft] = createSignal<Partial<NewRoom>>({});
  const models = followSource(navigator, (source) => source.models);
  const categories = followSource(navigator, (source) => source.categories);
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const creation = createCreation(props.controls);
  const room = (): NewRoom => ({
    ...EMPTY_ROOM,
    category: categories()[0]?.id ?? 0,
    modelName: models()[0]?.name ?? '',
    ...draft(),
  });
  const change = (part: Partial<NewRoom>): void => {
    setDraft((previous) => ({ ...previous, ...part }));
  };
  const canCreate = () => creation.canStart() && room().name.trim().length >= SHORTEST_NAME;

  onSettled(prepareRoom);

  return (
    <div class={styles['creator']}>
      <div class={styles['fields']}>
        <RoomBasicsFields
          basics={room()}
          navigator={navigator}
          isClubMember={isClubMember()}
          longestName={LONGEST_NAME}
          longestDescription={LONGEST_DESCRIPTION}
          onChange={change}
        />
        <ModelGrid
          models={models()}
          selectedName={room().modelName}
          locateImage={locateModelImage}
          onSelect={(modelName) => change({ modelName })}
        />
      </div>
      <output class={styles['notice']}>{creation.notice()}</output>
      <div class={styles['buttons']}>
        <PushButton onPress={props.onCancel}>Back</PushButton>
        <PushButton isDisabled={!canCreate()} onPress={() => creation.start({ ...room(), name: room().name.trim() })}>
          Create
        </PushButton>
      </div>
    </div>
  );
};
