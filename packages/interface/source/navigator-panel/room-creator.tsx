import type { NewRoom } from '@volt/world';
import { createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { RoomBasicsFields } from '../room-basics/room-basics-fields.tsx';
import { createCreation } from './create-creation.ts';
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

  onSettled(prepareRoom);

  return (
    <div class={styles['creator']}>
      <div class={styles['form']}>
        <RoomBasicsFields
          basics={room()}
          navigator={navigator}
          isClubMember={isClubMember()}
          longestName={LONGEST_NAME}
          longestDescription={LONGEST_DESCRIPTION}
          onChange={change}
        />
        <CreatorFooter
          creation={creation}
          canCreate={room().name.trim().length >= SHORTEST_NAME}
          onCreate={() => creation.start({ ...room(), name: room().name.trim() })}
          onCancel={props.onCancel}
        />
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
