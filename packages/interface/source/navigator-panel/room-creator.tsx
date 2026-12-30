import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { RoomBasicsFields } from '../room-basics/room-basics-fields.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createRoomDraft } from './create-room-draft.ts';
import { CreatorFooter } from './creator-footer.tsx';
import { ModelGrid } from './model-grid.tsx';
import styles from './room-creator.module.css';

interface RoomCreatorProps {
  readonly controls: NavigatorControls;
  readonly onCancel: () => void;
}

const LONGEST_NAME = 25;
const LONGEST_DESCRIPTION = 128;

export const RoomCreator = (props: RoomCreatorProps) => {
  loadPanelArt('plain-buttons');
  const text = useWindowTexts();
  const { locateModelImage, navigator, openClub, player } = props.controls;
  const { change, create, hasNameError, models, room } = createRoomDraft(props.controls);
  const isClubMember = followSource(player, (source) => source.isClubMember);

  return (
    <div class={styles['creator']}>
      <div class={styles['form']}>
        <RoomBasicsFields
          hasHints
          basics={room()}
          navigator={navigator}
          isClubMember={isClubMember()}
          longestName={LONGEST_NAME}
          longestDescription={LONGEST_DESCRIPTION}
          descriptionTitle={text('navigator.roomdesc')}
          nameError={hasNameError() ? text('navigator.createroom.nameerr') : undefined}
          onChange={change}
        />
        <CreatorFooter onCreate={create} onCancel={props.onCancel} />
      </div>
      <ModelGrid
        models={models()}
        selectedName={room().modelName}
        isClubMember={isClubMember()}
        locateImage={locateModelImage}
        onSelect={(modelName) => change({ modelName })}
        onOpenClub={openClub}
      />
    </div>
  );
};
