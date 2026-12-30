import { type Player, type Room, trimPlan } from '@volt/world';
import { createSignal, createUniqueId, onSettled, Show, untrack } from 'solid-js';
import type { FloorPreviewOpener } from '../floor-preview.ts';
import { followSource } from '../follow-source.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { BrushBar } from './brush-bar.tsx';
import { createFloorDraft } from './create-floor-draft.ts';
import { EditorFooter } from './editor-footer.tsx';
import styles from './floor-editor.module.css';
import { FloorMapField } from './floor-map-field.tsx';
import { FloorStage } from './floor-stage.tsx';
import { PlanFields } from './plan-fields.tsx';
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
  loadPanelArt('floor-editor');
  const hintId = createUniqueId();
  const { brush, change, changeBrush, draft, occupiedKeys, paint, startOver } = untrack(() =>
    createFloorDraft(props.room, props.controls.ownership),
  );
  const [isPlanTextOpen, setIsPlanTextOpen] = createSignal(false);
  const isClubMember = followSource(props.player, (player) => player.isClubMember);
  onSettled(props.controls.requestOccupiedTiles);

  return (
    <>
      <Panel title="Change the floor" frame="orange" rules={EDITOR_RULES} onClose={props.onClose}>
        <div class={styles['editor']}>
          <div class={styles['fields']}>
            <div class={styles['column']}>
              <BrushBar brush={brush()} onChange={changeBrush} />
              <FloorMapField draft={draft()} occupiedKeys={occupiedKeys()} hintId={hintId} onPaint={paint} />
            </div>
            <div class={styles['column']}>
              <PlanFields draft={draft()} isClubMember={isClubMember()} onChange={change} />
              <FloorStage draft={draft()} openFloorPreview={props.openFloorPreview} />
              <p id={hintId} class={styles['hint']}>
                Press a tile or drag over an area. With a keyboard, move with the arrow keys, hold Shift to mark an area
                and press Space. A dark bar marks furniture: those tiles keep their height.
              </p>
            </div>
          </div>
          <EditorFooter
            hasDoorOnFloor={draft().plan.heightAt(draft().entryTile) !== undefined}
            isPlanTextOpen={isPlanTextOpen()}
            onRevert={startOver}
            onTogglePlanText={() => setIsPlanTextOpen((isOpen) => !isOpen)}
            onSave={() => props.controls.saveFloorPlan(draft())}
          />
        </div>
      </Panel>
      <Show when={isPlanTextOpen()}>
        <PlanTextWindow
          draftPlan={draft().plan}
          roomPlan={trimPlan(props.room.floorPlan)}
          onSave={(planText) => props.controls.importFloorPlan(planText, draft())}
          onClose={() => setIsPlanTextOpen(false)}
        />
      </Show>
    </>
  );
};
