import { CLUB_CENTER_LINK } from '../club-controls.ts';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { RoomLimitCard } from '../navigator-alert/room-limit-card.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { RoomBasicsFields } from '../room-basics/room-basics-fields.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createRoomDraft } from './create-room-draft.ts';
import styles from './creator-panel.module.css';
import { ModelGrid } from './model-grid.tsx';

interface CreatorPanelProps {
  readonly controls: Pick<HotelControls, 'links' | 'locateImage' | 'navigator' | 'player'>;
  readonly onClose: () => void;
}

const CREATOR_RULES: WindowRules = { size: [585, 367], place: 'center', margins: [25, 6, 7] };
const LONGEST_NAME = 25;
const LONGEST_DESCRIPTION = 128;

const RoomCreator = (props: CreatorPanelProps) => {
  const text = useWindowTexts();
  const { player } = props.controls;
  const { navigator } = props.controls.navigator;
  const { change, create, hasNameError, models, room } = createRoomDraft(props.controls.navigator);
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
        <div class={styles['buttons']}>
          <LookButton look="plain" isMainAction onPress={create}>
            {text('navigator.createroom.create')}
          </LookButton>
          <LookButton look="plain" onPress={props.onClose}>
            {text('generic.cancel')}
          </LookButton>
        </div>
      </div>
      <ModelGrid
        models={models()}
        selectedName={room().modelName}
        isClubMember={isClubMember()}
        locateImage={props.controls.locateImage}
        onSelect={(modelName) => change({ modelName })}
        onOpenClub={() => props.controls.links.follow(CLUB_CENTER_LINK)}
      />
    </div>
  );
};

export const CreatorPanel = (props: CreatorPanelProps) => {
  loadPanelArt('navigator');
  const text = useWindowTexts();
  props.controls.navigator.commands.startCreating();
  const ownRoomLimit = followSource(props.controls.navigator.navigator, (navigator) => navigator.ownRoomLimit);
  return (
    <Show when={ownRoomLimit()}>
      {(limit) => (
        <Show
          when={limit().isReached}
          fallback={
            <Panel title={text('navigator.createroom.title')} rules={CREATOR_RULES} onClose={props.onClose}>
              <RoomCreator {...props} />
            </Panel>
          }
        >
          <RoomLimitCard mostRooms={limit().most} controls={props.controls} onClose={props.onClose} />
        </Show>
      )}
    </Show>
  );
};
