import type { Player, Room } from '@volt/world';
import { createSignal, onSettled, untrack } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { OwnershipControls } from '../ownership-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { changeHeightOnKeys } from './change-height-on-keys.ts';
import { createFloorDraft } from './create-floor-draft.ts';
import { EditorFooter } from './editor-footer.tsx';
import { FloorBoards } from './floor-boards.tsx';
import styles from './floor-editor.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { SideWindows } from './side-windows.tsx';

interface FloorEditorProps {
  readonly controls: OwnershipControls;
  readonly player: Player;
  readonly room: Room;
  readonly onHelp: (() => void) | undefined;
  readonly onClose: () => void;
}

const EDITOR_RULES: WindowRules = {
  size: [662, 600],
  place: 'center',
  margins: [33, 0, 0],
  resize: { width: [662, 1380], height: [600, 900] },
};

export const FloorEditor = (props: FloorEditorProps) => {
  loadPanelArt('floor-editor', 'alert', 'magnifier', 'turn-button');
  const floor = untrack(() => createFloorDraft(props));
  let editor: HTMLElement | undefined;
  const [isPlanTextOpen, setIsPlanTextOpen] = createSignal(false);
  const text = useWindowTexts();
  onSettled(props.controls.commands.requestOccupiedTiles);
  onSettled(() => changeHeightOnKeys(editor?.closest('section'), floor));

  return (
    <>
      <Panel
        title={text('floor.plan.editor.title')}
        frame="orange"
        rules={EDITOR_RULES}
        onHelp={props.onHelp}
        onClose={props.onClose}
      >
        <div
          ref={(element) => {
            editor = element;
          }}
          class={styles['editor']}
        >
          <header class={styles['banner']}>
            <ArtIcon name="floor-editor-logo" title="" />
            <small>{text('floor.plan.editor.subtitle')}</small>
          </header>
          <FloorBoards floor={floor} player={props.player} tilesUrl={props.controls.floorTilesUrl} />
          <EditorFooter
            isPlanTextOpen={isPlanTextOpen()}
            onRevert={floor.startOver}
            onTogglePlanText={() => setIsPlanTextOpen((isOpen) => !isOpen)}
            onClose={props.onClose}
            onSave={() => props.controls.commands.saveFloorPlan(floor.draft())}
          />
        </div>
      </Panel>
      <SideWindows
        controls={props.controls}
        floor={floor}
        roomPlan={props.room.floorPlan}
        isPlanTextOpen={isPlanTextOpen()}
        onClosePlanText={() => setIsPlanTextOpen(false)}
      />
    </>
  );
};
