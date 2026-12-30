import { type Player, type Room, trimPlan } from '@volt/world';
import { createSignal, onSettled, Show, untrack } from 'solid-js';
import type { FloorPreviewOpener } from '../floor-preview.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { BrushBar } from './brush-bar.tsx';
import { createFloorDraft } from './create-floor-draft.ts';
import { EditorFooter } from './editor-footer.tsx';
import styles from './floor-editor.module.css';
import { useWindowTexts } from '../window-texts.tsx';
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
  const { brush, change, changeBrush, draft, occupiedKeys, paint, startOver } = untrack(() =>
    createFloorDraft(props.room, props.controls.ownership),
  );
  const [isPlanTextOpen, setIsPlanTextOpen] = createSignal(false);
  const isClubMember = followSource(props.player, (player) => player.isClubMember);
  const text = useWindowTexts();
  onSettled(props.controls.commands.requestOccupiedTiles);

  return (
    <>
      <Panel title={text('floor.plan.editor.title')} frame="orange" rules={EDITOR_RULES} onClose={props.onClose}>
        <div class={styles['editor']}>
          <header class={styles['banner']}>
            <ArtIcon name="floor-editor-logo" title="" />
            <small>{text('floor.plan.editor.subtitle')}</small>
          </header>
          <div class={styles['fields']}>
            <div class={styles['board']}>
              <BrushBar brush={brush()} onChange={changeBrush} />
              <FloorMapField draft={draft()} occupiedKeys={occupiedKeys()} onPaint={paint} />
            </div>
            <div class={styles['board']}>
              <PlanFields draft={draft()} isClubMember={isClubMember()} onChange={change} />
              <FloorStage draft={draft()} openFloorPreview={props.openFloorPreview} />
            </div>
          </div>
          <EditorFooter
            hasDoorOnFloor={draft().plan.heightAt(draft().entryTile) !== undefined}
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
