import { type Player, type Room, trimPlan } from '@volt/world';
import { createSignal, onSettled, Show, untrack } from 'solid-js';
import type { FloorPreviewOpener } from '../floor-preview.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { OwnershipControls } from '../ownership-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { createFloorDraft } from './create-floor-draft.ts';
import { EditorFooter } from './editor-footer.tsx';
import { FloorBoards } from './floor-boards.tsx';
import styles from './floor-editor.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { PlanTextWindow } from './plan-text-window.tsx';

interface FloorEditorProps {
  readonly controls: OwnershipControls;
  readonly openFloorPreview: FloorPreviewOpener;
  readonly player: Player;
  readonly room: Room;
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
  const floor = untrack(() => createFloorDraft(props.room, props.controls.ownership));
  const { draft, startOver } = floor;
  const [isPlanTextOpen, setIsPlanTextOpen] = createSignal(false);
  const text = useWindowTexts();
  onSettled(props.controls.commands.requestOccupiedTiles);

  return (
    <>
      <Panel
        title={text('floor.plan.editor.title')}
        frame="orange"
        rules={EDITOR_RULES}
        onHelp={props.controls.openFloorHelp}
        onClose={props.onClose}
      >
        <div class={styles['editor']}>
          <header class={styles['banner']}>
            <ArtIcon name="floor-editor-logo" title="" />
            <small>{text('floor.plan.editor.subtitle')}</small>
          </header>
          <FloorBoards floor={floor} openFloorPreview={props.openFloorPreview} player={props.player} />
          <EditorFooter
            isPlanTextOpen={isPlanTextOpen()}
            onRevert={startOver}
            onTogglePlanText={() => setIsPlanTextOpen((isOpen) => !isOpen)}
            onClose={props.onClose}
            onSave={() => props.controls.commands.saveFloorPlan(draft())}
          />
        </div>
      </Panel>
      <Show when={isPlanTextOpen()}>
        <PlanTextWindow
          draftPlan={draft().plan}
          roomPlan={trimPlan(props.room.floorPlan)}
          onSave={(planText) => props.controls.commands.importFloorPlan(planText, draft())}
          onClose={() => setIsPlanTextOpen(false)}
        />
      </Show>
    </>
  );
};
